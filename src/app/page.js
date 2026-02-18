"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [bookmarks, setBookmarks] = useState([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [user, setUser] = useState(null);

  // Track logged-in user
  useEffect(() => {
    let mounted = true;

    async function getSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) setUser(session?.user || null);
    }

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (!session) setBookmarks([]);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch bookmarks
  async function fetchBookmarks() {
    if (!user) return;

    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setBookmarks(data);
  }

  // Add bookmark
  async function addBookmark() {
    if (!title || !url || !user) return;

    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) finalUrl = "https://" + finalUrl;

    const { error } = await supabase.from("bookmarks").insert([
      { title: title.trim(), url: finalUrl, user_id: user.id },
    ]);

    if (!error) {
      setTitle("");
      setUrl("");
      fetchBookmarks();
    }
  }

  // Delete bookmark
  async function deleteBookmark(id, bookmarkTitle) {
    const confirmDelete = window.confirm(`Remove "${bookmarkTitle}"?`);
    if (!confirmDelete) return;

    const { error } = await supabase.from("bookmarks").delete().eq("id", id);
    if (!error) setBookmarks(bookmarks.filter((b) => b.id !== id));
  }

  // Refetch when user changes
  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  function getFavicon(bookmarkUrl) {
    try {
      const domain = new URL(bookmarkUrl).hostname;
      return `https://www.google.com/s2/favicons?sz=32&domain=${domain}`;
    } catch {
      return null;
    }
  }

  // Login view
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
        <div className="w-full max-w-sm bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
          {/* Icon */}
          <div className="w-12 h-12 bg-amber-400 bg-opacity-10 border border-amber-400 border-opacity-20 rounded-xl flex items-center justify-center mb-6 mx-auto">
            <svg className="text-amber-400 w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-white text-center mb-1 tracking-tight">
            Bookmark<span className="text-amber-400">.</span>
          </h1>
          <p className="text-sm text-gray-500 text-center mb-8">Your personal link vault.</p>

          <button
            onClick={async () => await supabase.auth.signInWithOAuth({ provider: "google" })}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white hover:bg-gray-100 text-gray-800 font-semibold text-sm rounded-xl transition-colors duration-200 shadow"
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.5 6.5 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
              <path fill="#ff5100" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.5 6.5 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.1l-6.2-5.2C29.4 35.5 26.8 36.5 24 36.5c-5.2 0-9.6-3.3-11.3-8H6.4C9.7 38.8 16.4 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l.1-.1 6.2 5.2C37 39.5 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  // Logged-in view
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top navbar */}
      <header className="border-b border-gray-800 bg-gray-900 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="text-amber-400 w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span className="font-bold text-base tracking-tight">
              Bookmark<span className="text-amber-400">.</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user.user_metadata?.avatar_url && (
              <img
                src={user.user_metadata.avatar_url}
                alt="avatar"
                className="w-8 h-8 rounded-full border border-gray-700"
              />
            )}
            <span className="text-sm text-gray-400 hidden sm:block">
              {user.user_metadata?.full_name || user.email}
            </span>
            <button
              onClick={async () => { await supabase.auth.signOut(); setUser(null); setBookmarks([]); }}
              className="text-sm text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500 hover:bg-red-500 hover:bg-opacity-10 px-3 py-1.5 rounded-lg transition-colors duration-200"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 flex flex-col gap-8">
        {/* Page title + count */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight">My Bookmarks</h2>
          <p className="text-sm text-gray-500 mt-1">
            {bookmarks.length} {bookmarks.length === 1 ? "link" : "links"} saved
          </p>
        </div>

        {/* Add bookmark card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
            Add new bookmark
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Title  (e.g. Tailwind Docs)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addBookmark()}
              className="flex-1 bg-gray-950 border border-gray-700 focus:border-amber-400 focus:outline-none text-sm text-white placeholder-gray-600 rounded-xl px-4 py-3 transition-colors duration-200"
            />
            <input
              type="text"
              placeholder="URL  (e.g. tailwindcss.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addBookmark()}
              className="flex-1 bg-gray-950 border border-gray-700 focus:border-amber-400 focus:outline-none text-sm text-white placeholder-gray-600 rounded-xl px-4 py-3 transition-colors duration-200"
            />
            <button
              onClick={addBookmark}
              disabled={!title || !url}
              className="flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-gray-900 font-bold text-sm px-6 py-3 rounded-xl transition-colors duration-200 whitespace-nowrap"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Save
            </button>
          </div>
        </div>

        {/* Bookmark list */}
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-gray-800 rounded-2xl text-center gap-3">
            <svg className="w-10 h-10 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <p className="text-sm font-semibold text-gray-500">No bookmarks yet</p>
            <p className="text-xs text-gray-700">Save your first link above to get started.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {bookmarks.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between gap-4 bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl px-4 py-3.5 transition-colors duration-200"
              >
                {/* Left: favicon + text */}
                <div className="flex items-center gap-3 min-w-0">
                  {getFavicon(b.url) && (
                    <img
                      src={getFavicon(b.url)}
                      alt=""
                      className="w-5 h-5 rounded flex-shrink-0"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  )}
                  <div className="min-w-0">
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm font-medium text-white hover:text-amber-400 truncate transition-colors duration-150"
                    >
                      {b.title}
                    </a>
                    <span className="block text-xs text-gray-600 truncate font-mono mt-0.5">
                      {b.url}
                    </span>
                  </div>
                </div>

                {/* Right: actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-700 text-gray-500 hover:text-green-400 hover:border-green-500 hover:bg-green-500 hover:bg-opacity-10 transition-colors duration-200"
                    title="Open link"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                  <button
                    onClick={() => deleteBookmark(b.id, b.title)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-700 text-gray-500 hover:text-red-400 hover:border-red-500 hover:bg-red-500 hover:bg-opacity-10 transition-colors duration-200"
                    title="Delete bookmark"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
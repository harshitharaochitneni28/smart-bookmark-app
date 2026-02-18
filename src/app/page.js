"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  // State variables
  const [bookmarks, setBookmarks] = useState([]); // all bookmarks
  const [title, setTitle] = useState("");         // input for title
  const [url, setUrl] = useState("");             // input for URL
  const [user, setUser] = useState(null);         // logged-in user

  // Track logged-in user (Supabase v2)
  useEffect(() => {
    let mounted = true;

    async function getSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) setUser(session?.user || null);
    }

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (!session) setBookmarks([]); // clear bookmarks on logout
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch bookmarks for the current user
  async function fetchBookmarks() {
    if (!user) return;

    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", user.id);

    if (!error) setBookmarks(data);
    console.log("FETCH DATA:", data);
    console.log("FETCH ERROR:", error);
  }

  // Add new bookmark
  async function addBookmark() {
    if (!title || !url || !user) return; // prevent empty input or no user

    const { data, error } = await supabase.from("bookmarks").insert([
      {
        title,
        url,
        user_id: user.id, // store logged-in user's ID
      },
    ]);

    if (!error) {
      setTitle(""); // clear input
      setUrl("");
      fetchBookmarks(); // refresh bookmark list
    }

    console.log("INSERT DATA:", data);
    console.log("INSERT ERROR:", error);
  }

  // Delete a bookmark
  async function deleteBookmark(id) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("id", id);

    if (!error) {
      setBookmarks(bookmarks.filter((b) => b.id !== id));
    }
  }

  // Fetch bookmarks when user changes
  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  // If not logged in, show Google login
  if (!user) {
    return (
      <div className="p-4 max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Smart Bookmark App</h1>

        <button
          onClick={async () => {
            await supabase.auth.signInWithOAuth({ provider: "google" });
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Login with Google
        </button>
      </div>
    );
  }

  // Logged-in UI
  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Smart Bookmark App</h1>

      {/* Logout button */}
      <button
        onClick={async () => {
          await supabase.auth.signOut();
          setUser(null);
          setBookmarks([]);
        }}
        className="px-4 py-2 bg-gray-500 text-white rounded mb-4"
      >
        Logout
      </button>

      {/* Input fields and Add button */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <input
          type="text"
          placeholder="URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <button
          onClick={addBookmark}
          className="px-4 py-2 bg-green-500 text-white rounded"
        >
          Add
        </button>
      </div>

      {/* Display bookmarks with Delete button */}
      <ul>
        {bookmarks.map((b) => (
          <li
            key={b.id}
            className="flex justify-between items-center p-2 border-b"
          >
            <div>
              {b.title} - <a href={b.url} target="_blank">{b.url}</a>
            </div>
            <button
              onClick={() => deleteBookmark(b.id)}
              className="text-red-500 px-2 py-1 border rounded"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

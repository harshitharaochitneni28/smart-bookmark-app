Smart Bookmark App

A full-stack bookmark management application built using Next.js (App Router), Supabase, and Tailwind CSS.

This application allows users to securely log in using Google, add and manage bookmarks, and experience real-time updates across multiple tabs.

🚀 Features

Google Authentication (Supabase Auth)

User-specific bookmark storage

Add and delete bookmarks

Delete confirmation dialog

Dynamic favicon fetching

Real-time updates across multiple browser tabs

Responsive dark-themed UI

Deployed on Vercel

🛠️ Tech Stack

Frontend: Next.js (App Router)

Styling: Tailwind CSS

Authentication & Database: Supabase

Deployment: Vercel

📂 Project Structure Overview

app/page.js – Main application logic

Supabase client configuration for authentication and database interaction

Tailwind-based UI components

🔐 Authentication Flow

Users authenticate using Google OAuth via Supabase.

Session state is handled using:

getSession()

onAuthStateChange()

Conditional rendering ensures:

Login screen for unauthenticated users

Dashboard for authenticated users

🗄️ Database Design

A bookmarks table is used with:

id

title

url

user_id

created_at

Each bookmark is filtered using user_id to ensure users only see their own data.

⚡ Real-Time Functionality

Supabase Realtime is used to listen for INSERT and DELETE events on the bookmarks table.

When a change occurs:

The UI updates instantly

No page refresh is required

Works across multiple tabs

🧠 Challenges Faced & Solutions
1. Authentication State Handling

Managing session state across reloads required careful use of getSession() and onAuthStateChange().
Resolved by properly syncing session state with React state.

2. OAuth Redirect Issues

Initially, login redirects failed in production due to incorrect Site URL configuration in Supabase.
Resolved by configuring both localhost and Vercel URLs in Supabase Auth settings.

3. Real-Time Sync Testing

Ensuring consistent behavior across multiple browser tabs required proper subscription handling.
Resolved by verifying Supabase channel listeners and state updates.

4. UI Improvements

The initial layout was basic.
Refactored using Tailwind utility classes for better spacing, visual hierarchy, and responsiveness.

🧪 Running Locally

Clone the repository

Install dependencies

npm install


Add environment variables:

NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key


Start development server

npm run dev


Open:

http://localhost:3000

🌍 Deployment

The application is deployed on Vercel with automatic deployment triggered on every GitHub push.

🎯 Conclusion

This project demonstrates:

Authentication implementation

Database integration

Real-time updates

State management

Responsive UI design

Production deployment workflow

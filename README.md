# CrunchLy

A modern social platform for discovering, sharing, and saving recipes.

Built with a scalable full-stack architecture using Next.js, TypeScript, Prisma, PostgreSQL, NextAuth, and Cloudinary.

## Tech Stack

### Frontend

* Next.js 16 (App Router)
* TypeScript
* Tailwind CSS
* shadcn/ui (planned)
* Framer Motion (planned)
* Lucide React (planned)

### Backend

* Next.js API Routes
* Prisma ORM
* PostgreSQL (Neon)

### Authentication

* NextAuth
* Credentials Authentication
* Email Verification (planned)
* Password Reset (planned)
* Google OAuth (planned)

### Storage

* Cloudinary

## Features

### User Accounts

* User Registration
* User Login
* User Profiles
* Avatar Uploads
* Bio Editing
* Follow / Unfollow Users

### Recipes

* Create Recipes
* Edit Recipes
* View Recipe Details
* Recipe Feed
* Recipe Search

### Social Features

* Comments
* Likes
* Saved Recipes
* Followers & Following

### Planned Features

* Notifications
* Google Login
* Email Verification
* Forgot Password
* AI Recipe Assistant
* Recipe Collections
* Recipe Recommendations
* Recipe Reels

## Infrastructure

* PostgreSQL Database (Neon)
* Cloudinary Media Storage
* GitHub Version Control
* Vercel Deployment (Upcoming)

## Development Status

🚧 Active Development

Current focus:

* Authentication UX Improvements
* shadcn/ui Integration
* Framer Motion Animations
* Notification System
* Production Deployment


app/profile/edit/page.tsx 
app/profile/ProfileForm.tsx  
app/api/profile/route.ts   
app/api/profile/username/route.ts  
app/api/profile/email/route.ts  
app/api/profile/password/route.ts  
app/api/profile/delete/route.ts  
lib/auth.ts  
components/Navbar.tsx  
app/users/[username]/page.tsx


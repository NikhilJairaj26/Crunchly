# CrunchLy 🍳

A social platform for discovering, sharing, and saving recipes — built with a modern, scalable full-stack architecture.

## Tech Stack

**Frontend**
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React

**Backend**
- Next.js API Routes
- Prisma ORM
- PostgreSQL (Neon)

**Auth**
- NextAuth (Credentials)

**Storage**
- Cloudinary

## Features

### Accounts & Profiles
- Registration & login
- Profile pages with avatar and bio
- Follow / unfollow users
- Profile settings — update username, email, and password, or delete account

### Recipes
- Create, edit, and view recipes
- Recipe feed with search

### Social
- Likes, comments, and saved recipes
- Followers & following
- In-app notifications (kitchen-themed activity feed)

### Planned
- Google OAuth
- Email verification
- Forgot password flow
- AI recipe assistant
- Recipe collections & recommendations
- Recipe reels

## Project Structure

```
app/
  profile/
    edit/page.tsx        # Profile settings page
    ProfileForm.tsx       # Profile edit form
  api/
    profile/
      route.ts            # Update profile (name/bio/avatar)
      username/route.ts    # Update username
      email/route.ts       # Update email
      password/route.ts    # Update password
      delete/route.ts      # Delete account
  users/
    [username]/page.tsx   # Public profile page

components/
  Navbar.tsx

lib/
  auth.ts                 # NextAuth config
```

## Infrastructure

- PostgreSQL (Neon)
- Cloudinary media storage
- GitHub version control
- Vercel deployment (upcoming)

## Development Status

🚧 Active development — current focus:

- Profile settings UX
- Notification system polish
- Production deployment
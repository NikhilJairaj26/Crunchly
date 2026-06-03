# CrunchLy Project Status

## Project Overview

CrunchLy is a recipe-sharing social platform inspired by Instagram/Reels but focused on recipes.

Users can:

* Register accounts
* Login securely
* Create recipes
* Upload recipe images
* Browse recipe feeds
* View recipe details
* Like recipes
* Comment on recipes
* View user profiles

---

# Tech Stack

## Frontend

* Next.js 16 (App Router)
* TypeScript
* Tailwind CSS

## Backend

* Next.js Route Handlers
* Prisma ORM
* MySQL

## Authentication

* NextAuth v4
* Credentials Provider
* JWT Sessions

## Image Storage

* Cloudinary

## Database

* MySQL

---

# Current Progress

## Completed

### Project Setup

* Next.js project created
* TypeScript configured
* Tailwind configured
* Git initialized
* GitHub repository connected

### Database

* Prisma installed
* Prisma Client installed
* MySQL connected successfully
* DATABASE_URL configured
* Prisma migrations working

### Authentication

* User registration API
* Password hashing with bcrypt
* User login with NextAuth Credentials Provider
* JWT session strategy
* Session callback configured
* JWT callback configured
* User ID stored inside session
* Authentication tested successfully

### Session Handling

Current session format:

```json
{
  "user": {
    "name": "testuser",
    "email": "test@example.com",
    "id": "1"
  }
}
```

### Recipes

#### Create Recipe API

Route:

POST /api/recipes

Features:

* Requires authentication
* Generates slug
* Saves recipe to database
* Associates recipe with logged-in user
* Supports image URLs

#### Fetch Recipes API

Route:

GET /api/recipes

Features:

* Returns all recipes
* Includes author information
* Ordered by newest first

### Recipe Feed

Route:

/dashboard

Features:

* Displays all recipes
* Uses Prisma directly (no internal API fetch)
* Shows:

  * Title
  * Description
  * Author
  * Image thumbnail
* Links to recipe detail page
* Empty-state support

### Recipe Creation Page

Route:

/recipes/new

Features:

* Create recipe form
* Image upload support
* Client-side validation
* Redirects to recipe page after creation

### Dynamic Recipe Pages

Route:

/recipes/[slug]

Features:

* Dynamic routing
* Fetch recipe by slug
* Show recipe details
* Show author
* Show recipe image
* Show comments
* Show likes
* Author profile navigation

Example:

/recipes/butter-chicken

### Comments

#### Create Comment API

Route:

POST /api/recipes/[id]/comments

Features:

* Requires authentication
* Associates comment with user
* Associates comment with recipe

#### Comment UI

Component:

components/CommentForm.tsx

Features:

* Submit comments directly from recipe page
* Integrated with API
* Comments display newest first

### Likes

#### Like API

Route:

POST /api/recipes/[id]/like

Features:

* Toggle like/unlike
* Requires authentication
* Prevents duplicate likes
* Uses RecipeLike table

#### Like UI

Component:

components/LikeButton.tsx

Features:

* Live count updates
* Persisted in database
* Detects whether current user liked recipe

Current behavior:

❤️ Liked

or

🤍 Like

depending on user state.

### User Profiles

Route:

/users/[username]

Features:

* Dynamic user profiles
* Recipe count
* User recipe listing
* Links from feed
* Links from recipe pages
* Links from comments

Example:

/users/testuser

### Image Uploads

Route:

POST /api/upload

Features:

* Upload image to Cloudinary
* Returns Cloudinary URL
* Stores image URL in recipe
* Displays image in feed
* Displays image on recipe page

### Navigation

Component:

components/Navbar.tsx

Features:

* Feed navigation
* Create Recipe navigation
* My Profile navigation
* Login button
* Logout button
* Session-aware UI

---

# Database Schema

## User

```prisma
model User {
  id Int @id @default(autoincrement())

  email String @unique
  username String @unique
  password String

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  recipes RecipePost[]
  comments Comment[]
  likes RecipeLike[]
}
```

## RecipePost

```prisma
model RecipePost {
  id Int @id @default(autoincrement())

  title String
  description String?
  imageUrl String?
  slug String @unique

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  userId Int
  user User @relation(fields: [userId], references: [id])

  comments Comment[]
  likes RecipeLike[]
}
```

## Comment

```prisma
model Comment {
  id Int @id @default(autoincrement())

  content String

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  userId Int
  user User @relation(fields: [userId], references: [id])

  recipeId Int
  recipe RecipePost @relation(fields: [recipeId], references: [id])
}
```

## RecipeLike

```prisma
model RecipeLike {
  id Int @id @default(autoincrement())

  createdAt DateTime @default(now())

  userId Int
  user User @relation(fields: [userId], references: [id])

  recipeId Int
  recipe RecipePost @relation(fields: [recipeId], references: [id])

  @@unique([userId, recipeId])
}
```

---

# Important Files

## Authentication

lib/auth.ts
lib/session.ts

app/api/auth/register/route.ts

app/api/auth/[...nextauth]/route.ts

## Database

lib/prisma.ts

prisma/schema.prisma

## Cloudinary

lib/cloudinary.ts

app/api/upload/route.ts

## Recipes

app/api/recipes/route.ts

app/api/recipes/[id]/comments/route.ts

app/api/recipes/[id]/like/route.ts

## Pages

app/dashboard/page.tsx

app/recipes/new/page.tsx

app/recipes/[slug]/page.tsx

app/users/[username]/page.tsx

app/layout.tsx

## Components

components/Navbar.tsx

components/LogoutButton.tsx

components/RecipeCard.tsx

components/RecipeForm.tsx

components/CommentForm.tsx

components/LikeButton.tsx

---

# Current Verified Milestone

Authenticated users can:

* Register
* Login
* Logout
* Create recipes
* Upload images
* View recipes
* View recipe details
* Like recipes
* Comment on recipes
* Browse profiles

All data is stored in MySQL through Prisma.

Images are stored in Cloudinary.

---

# Recommended Next Features

## Phase 8

### Route Protection

Protect:

* /recipes/new
* /api/upload

Redirect unauthenticated users to login.

### Middleware

Add Next.js middleware authentication checks.

---

## Phase 9

### User Profile Improvements

* Profile avatar
* Joined date
* Total likes received
* User statistics

---

## Phase 10

### Search

* Search recipes
* Search users
* Search by title

---

## Phase 11

### UI Polish

* Responsive design
* Better loading states
* Better empty states
* Next/Image optimization
* Improved typography

---

## Phase 12

### Deployment

* Vercel deployment
* Production database
* Environment variables
* Production testing
* Domain setup

---

# Instructions For Future ChatGPT Sessions

Before suggesting fixes:

1. Ask for the relevant file(s).
2. Do not assume code contents.
3. Request current code when debugging.
4. Request folder structure if routing issues occur.
5. Request terminal errors if build/runtime errors occur.

Do not reimplement:

* Prisma setup
* MySQL setup
* NextAuth setup
* Session handling

unless there is a confirmed issue.

Current verified milestone:

"Authenticated users can create, upload, browse, like, comment on, and view recipes with images and user profiles."

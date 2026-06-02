# CrunchLy Project Status

## Project Overview

CrunchLy is a recipe-sharing social platform inspired by Instagram/Reels but focused on recipes.

Users can:

* Create accounts
* Login securely
* Post recipes
* Like recipes
* Comment on recipes
* Browse recipe feeds

---

# Tech Stack

Frontend:

* Next.js 16 (App Router)
* TypeScript
* Tailwind CSS

Backend:

* Next.js Route Handlers
* Prisma ORM
* MySQL

Authentication:

* NextAuth v4
* Credentials Provider
* JWT Sessions

Database:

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

* User registration API created
* Password hashing with bcrypt
* User login via NextAuth Credentials Provider
* JWT session strategy enabled
* Session callback configured
* JWT callback configured
* User ID stored inside session
* Authentication tested successfully

### Session Handling

Current session output:

```json
{
  "user": {
    "name": "testuser",
    "email": "test@example.com",
    "id": "1"
  }
}
```

Session is working correctly.

### Recipe Creation

Protected endpoint:

POST /api/recipes

Features:

* Requires authentication
* Creates recipe
* Generates slug
* Saves recipe in database
* Links recipe to logged-in user

Successfully tested.

Server log:

```bash
GET SESSION: {
  user: {
    name: 'testuser',
    email: 'test@example.com',
    image: undefined,
    id: '1'
  }
}

POST /api/recipes 201
```

Authentication + recipe creation confirmed working.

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

## Prisma

```text
prisma/schema.prisma
```

## Database

```text
lib/prisma.ts
```

## Authentication

```text
lib/auth.ts
lib/session.ts
app/api/auth/register/route.ts
app/api/auth/[...nextauth]/route.ts
```

## Recipes

```text
app/api/recipes/route.ts
```

## Pages

```text
app/page.tsx
app/dashboard/page.tsx
```

---

# Lessons Learned

## NextAuth Folder

Folder name:

```text
app/api/auth/[...nextauth]/route.ts
```

Explanation:

```text
[...nextauth]
```

is a catch-all route.

Handles:

/api/auth/signin
/api/auth/signout
/api/auth/session
/api/auth/callback/*
/api/auth/providers

All auth routes automatically go through this file.

---

# Testing Notes

Thunder Client cannot automatically use browser login cookies.

This is why:

```json
{
  "error": "Unauthorized"
}
```

was returned during testing.

Recipe creation must be tested while logged into the website because NextAuth stores authentication in browser cookies.

---

# Git Status

Recommended commands:

```bash
git status
git log --oneline --graph --decorate --all
git branch
```

Commit after every completed feature.

Example:

```bash
git add .
git commit -m "Recipe creation working with authentication"
git push origin main
```

---

# MVP Roadmap

## Completed

* [x] User registration
* [x] User login
* [x] Authentication
* [x] Session handling
* [x] Recipe creation API
* [x] Database schema

## Next

### Phase 1

* [ ] Fetch all recipes API
* [ ] Dashboard feed
* [ ] Show recipes on page

### Phase 2

* [ ] Single recipe page
* [ ] Dynamic recipe routes

### Phase 3

* [ ] Create comments API
* [ ] Show comments

### Phase 4

* [ ] Likes API
* [ ] Like/unlike recipes

### Phase 5

* [ ] Image upload support

### Phase 6

* [ ] UI polish
* [ ] Responsive design

### Phase 7

* [ ] Deployment

---

# Instructions For Future ChatGPT Sessions

You are continuing development of the CrunchLy project.

Before suggesting fixes:

1. Ask for the relevant file(s).
2. Do not assume code contents.
3. Request current code when debugging.
4. Request folder structure if routing issues occur.
5. Request terminal errors if build/runtime errors occur.

Important:
The project already has working:

* Prisma
* MySQL
* NextAuth
* JWT sessions
* Recipe creation API

Do not reimplement these unless there is a confirmed issue.

Current verified milestone:

"Authenticated users can successfully create recipes stored in MySQL."

Next recommended feature:

"Build recipe feed and fetch-all-recipes API."

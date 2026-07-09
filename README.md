<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fredoka&weight=700&size=34&duration=2800&pause=900&color=FF7A59&center=true&vCenter=true&width=720&lines=%F0%9F%8E%A8+Doodle+Gallery;%E2%9C%A8+Draw.+Submit.+Like.+Explore.;A+Public+Museum+for+Tiny+Internet+Art" alt="Doodle Gallery animated title" />

<br />

# 🎨 Doodle Gallery

### A playful public doodle museum built with **Vite**, **JavaScript**, and **Supabase**

Draw doodles, choose creative tools, submit your artwork, like gallery pieces, and explore everyone’s drawings in a colorful public museum-style gallery.

<br />

<a href="https://www.linkedin.com/in/anant-jodha/" target="_blank">
  <img src="https://img.shields.io/badge/LinkedIn-Anant%20Jodha-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
</a>
<a href="#-features">
  <img src="https://img.shields.io/badge/View-Features-FF7A59?style=for-the-badge" alt="View Features" />
</a>
<a href="#-getting-started">
  <img src="https://img.shields.io/badge/Get-Started-7BD389?style=for-the-badge" alt="Get Started" />
</a>

<br />
<br />

<img src="https://img.shields.io/badge/Frontend-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Language-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
<img src="https://img.shields.io/badge/Backend-Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
<img src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />

![Dashboard](src/assets/s1.png)
![Prompt](src/assets/s2.png)
![Tools](src/assets/s3.png)

</div>

---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Preview](#-preview)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Supabase Setup](#-supabase-setup)
- [How It Works](#-how-it-works)
- [Drawing Tools](#-drawing-tools)
- [Gallery Frames](#-gallery-frames)
- [Testing Checklist](#-testing-checklist)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Author](#-author)

---

## 🖼️ Project Overview

**Doodle Gallery** is an interactive drawing web app where users can create doodles directly in the browser and publish them to a shared public gallery.

The app stores drawing images in **Supabase Storage** and saves drawing metadata in a **Supabase PostgreSQL table**.

Users can:

- Draw with multiple creative tools
- Pick colors and brush sizes
- Generate random drawing prompts
- Submit doodles to a public gallery
- Like drawings
- View doodles inside museum-style frames

---

## ✨ Features

### 🎨 Creative Drawing

- Pen tool
- Rainbow pen
- Highlighter
- Spray tool
- Pixel brush
- Stamp tool
- Shape tool
- Fill tool
- Eraser tool
- Adjustable brush size
- Color palette
- Custom color picker

### 🖼️ Public Gallery

- Uploads doodles to Supabase Storage
- Saves captions and metadata to Supabase Database
- Loads previous doodles on page refresh
- Shows newest drawings first
- Adds museum-style frames
- Includes like buttons for each doodle

### 🎲 Fun Extras

- Random drawing prompt generator
- Friendly colorful UI
- Responsive design
- Public creative gallery experience

---

## 🚀 Live Demo

> Add your deployed project link here after deployment.

```txt
https://your-doodle-gallery.vercel.app
```

---

## 📸 Preview

> Add a screenshot later by saving it as `public/preview.png`.

```md
![Doodle Gallery Preview](./public/preview.png)
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **HTML** | App structure |
| **CSS** | Styling, layout, gallery frames |
| **JavaScript** | Canvas drawing, tools, Supabase logic |
| **Vite** | Local dev server and build tool |
| **Supabase** | Backend, database, and storage |
| **PostgreSQL** | Drawing metadata database |
| **GitHub** | Version control |
| **Vercel** | Deployment |

---

## 📁 Project Structure

```txt
doodle-gallery/
│
├── public/
│   └── preview.png
│
├── src/
│   ├── main.js
│   ├── style.css
│   └── supabaseClient.js
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

---

## ⚙️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/doodle-gallery.git
```

### 2. Open the Project

```bash
cd doodle-gallery
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### 5. Start the Development Server

```bash
npm run dev
```

Then open the localhost URL shown in your terminal.

---

## 🔐 Environment Variables

Create a `.env` file in the project root folder.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Example:

```env
VITE_SUPABASE_URL=https://abcdefghijk.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxx
```

> Never commit your `.env` file to GitHub.

Make sure your `.gitignore` includes:

```txt
.env
node_modules
dist
```

---

## 🧩 Supabase Setup

### 1. Create the `drawings` Table

Open **Supabase → SQL Editor → New Query** and run:

```sql
create table if not exists public.drawings (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  caption text,
  flagged boolean not null default false,
  likes integer not null default 0,
  created_at timestamptz not null default now()
);
```

---

### 2. Create the Storage Bucket

Go to:

```txt
Supabase → Storage → New bucket
```

Create a public bucket named exactly:

```txt
drawings
```

> The bucket name must be `drawings`, not `drawing`.

---

### 3. Add Supabase Policies

Run this in **Supabase SQL Editor**:

```sql
grant usage on schema public to anon;

grant select, insert, update on table public.drawings to anon;

alter table public.drawings enable row level security;

drop policy if exists "Anyone can read drawings" on public.drawings;
drop policy if exists "Anyone can insert drawings" on public.drawings;
drop policy if exists "Anyone can update drawing likes" on public.drawings;
drop policy if exists "Anyone can view drawing files" on storage.objects;
drop policy if exists "Anyone can upload drawing files" on storage.objects;

create policy "Anyone can read drawings"
on public.drawings
for select
to anon
using (true);

create policy "Anyone can insert drawings"
on public.drawings
for insert
to anon
with check (true);

create policy "Anyone can update drawing likes"
on public.drawings
for update
to anon
using (true)
with check (true);

create policy "Anyone can view drawing files"
on storage.objects
for select
to anon
using (bucket_id = 'drawings');

create policy "Anyone can upload drawing files"
on storage.objects
for insert
to anon
with check (bucket_id = 'drawings');
```

---

## 🧠 How It Works

```txt
User draws on canvas
        ↓
Canvas is converted to PNG
        ↓
PNG uploads to Supabase Storage
        ↓
Image path, caption, likes, and timestamp save to Supabase Database
        ↓
Gallery loads doodles from Supabase
        ↓
Visitors can like doodles
```

---

## 🖌️ Drawing Tools

| Tool | Description |
|---|---|
| **Pen** | Standard drawing brush |
| **Rainbow** | Changes hue while drawing |
| **Highlighter** | Semi-transparent marker effect |
| **Spray** | Spray-paint effect |
| **Pixel** | Pixelated square brush |
| **Stamp** | Places star stamps |
| **Shape** | Draws random circles and squares |
| **Fill** | Fills the canvas background |
| **Eraser** | Removes parts of the drawing |

---

## 🖼️ Gallery Frames

Each doodle appears inside a random museum-style frame.

| Frame | Style |
|---|---|
| **Gold** | Classic museum frame |
| **Wood** | Warm wooden frame |
| **Modern** | Clean black frame |
| **Sticker** | Fun dashed sticker frame |
| **Polaroid** | Photo-style frame |

---

## 🎲 Random Prompt Generator

The app includes a prompt button with ideas like:

```txt
Draw a tiny alien
Draw your dream house
Draw a happy cloud
Draw a robot pet
Draw a magical tree
Draw a sleepy dragon
Draw a pizza planet
Draw a cat astronaut
```

---

## ✅ Testing Checklist

Before deployment, test:

- [ ] App runs with `npm run dev`
- [ ] Canvas allows drawing
- [ ] Color palette works
- [ ] Custom color picker works
- [ ] Brush size slider works
- [ ] Pen tool works
- [ ] Rainbow pen works
- [ ] Highlighter works
- [ ] Spray tool works
- [ ] Pixel brush works
- [ ] Stamp tool works
- [ ] Shape tool works
- [ ] Fill tool works
- [ ] Eraser works
- [ ] Random prompt button works
- [ ] Submit button uploads drawing
- [ ] Drawing appears in Supabase Storage
- [ ] Drawing row appears in Supabase Table Editor
- [ ] Gallery loads saved drawings
- [ ] Like button updates likes
- [ ] Likes remain after refresh
- [ ] Page works on mobile screen sizes

---

## 🚀 Deployment

You can deploy this project using **Vercel**.

### Build Command

```bash
npm run build
```

### Output Directory

```txt
dist
```

### Environment Variables on Vercel

Add these in your Vercel project settings:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

---

## 🔒 Security Notes

This project allows public users to upload drawings and update likes.

For a production version, consider adding:

- Authentication
- Upload rate limiting
- File size restrictions
- MIME type restrictions
- Report button
- Admin moderation panel
- Delete controls
- Safer like handling
- Stricter Row Level Security policies

---

## 🐞 Troubleshooting

### Supabase returns an empty array

```txt
Supabase data: []
Supabase error: null
```

This is good. It means Supabase is connected, but there are no drawings yet.

---

### Bucket not found

Make sure your bucket is named exactly:

```txt
drawings
```

---

### Upload failed

Check:

- Storage bucket exists
- Bucket is public
- Storage policies were added
- `.env` values are correct
- Dev server was restarted after editing `.env`

---

### Environment variables are not working

Make sure:

```txt
.env is in the project root folder
.env is not named .env.txt
variables start with VITE_
npm run dev was restarted after editing .env
```

---

## 📌 Future Improvements

- Undo and redo buttons
- Download drawing as PNG
- Artist name field
- Gallery search
- Sort by newest, oldest, most liked, random
- Report drawing feature
- Admin moderation page
- Authentication
- Real-time gallery updates

---

## 👨‍💻 Author

<div align="center">

### Made with ❤️ by **Anant Jodha**

<a href="https://www.linkedin.com/in/anant-jodha/" target="_blank">
  <img src="https://img.shields.io/badge/Connect%20on%20LinkedIn-Anant%20Jodha-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="Connect on LinkedIn" />
</a>

<br />
<br />

<img src="https://img.shields.io/badge/Keep-Creating-FF7A59?style=for-the-badge" alt="Keep Creating" />
<img src="https://img.shields.io/badge/Build-For%20Fun-7BD389?style=for-the-badge" alt="Build For Fun" />

</div>

---

<div align="center">

## 🌟 Show Your Support

If you like this project, give it a ⭐ on GitHub.

<br />

**Draw something. Share creativity. Build for fun.**

</div>

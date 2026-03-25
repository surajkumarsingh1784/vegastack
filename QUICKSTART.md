# Quick Start Guide

## 1. Create .env.local File

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Then edit `.env.local` with your actual Supabase credentials:

```env
# Get these from your Supabase project settings (Settings > API)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Generate a secure random string (run this command):
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_generated_secret_here_minimum_32_chars
```

## 2. Set Up Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy the entire contents of `database/schema.sql`
4. Paste and execute the SQL script
5. Verify all tables and triggers were created successfully

Tables created:
- users
- posts
- likes
- comments
- follows

## 3. Create Supabase Storage Buckets

### Create Avatars Bucket:
1. Go to Storage in Supabase dashboard
2. Click "New Bucket"
3. Name: `avatars`
4. Make it **Public**
5. Create the bucket

### Create Post Images Bucket:
1. Click "New Bucket"
2. Name: `post-images`
3. Make it **Public**
4. Create the bucket

### Set Storage Policies:
You may need to add RLS policies for storage. Go to Storage > Policies and add:

**For avatars bucket:**
- Allow authenticated users to INSERT
- Allow public to SELECT

**For post-images bucket:**
- Allow authenticated users to INSERT
- Allow public to SELECT

## 4. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 5. Test the Application

### Register a User:
1. Go to http://localhost:3000
2. Click "Register"
3. Fill in all fields with valid data
4. Submit the form

### Login:
1. Use your email or username
2. Enter password
3. You'll be redirected to /feed

### Create a Post:
1. In the feed, use the "Create a post" form
2. Enter text (max 280 chars)
3. Optionally upload an image (JPEG/PNG, max 2MB)
4. Click "Post"

### Like and Comment:
1. Click the heart icon to like posts
2. Click on a post to view details
3. Add comments in the comment section
4. Delete your own comments

### View Profile:
1. Click on a username
2. View user's posts and stats
3. Follow/unfollow users

## 6. Common Issues

### Issue: "Cannot find module 'crypto'"
- This is a Node.js built-in module
- Should work by default in Next.js API routes

### Issue: "Unauthorized" errors
- Check that JWT_SECRET is set in .env.local
- Ensure token is being sent in Authorization header
- Check that token hasn't expired (7 days)

### Issue: Image upload fails
- Verify storage buckets exist (`avatars` and `post-images`)
- Check bucket permissions (public read, authenticated write)
- Ensure SUPABASE_SERVICE_ROLE_KEY is correct

### Issue: Database connection fails
- Verify NEXT_PUBLIC_SUPABASE_URL is correct
- Check NEXT_PUBLIC_SUPABASE_ANON_KEY is valid
- Ensure database schema has been run

## 7. Deployment to Vercel

1. Push code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit: SocialConnect application"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com)
3. Import your GitHub repository
4. Add environment variables in Vercel dashboard:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - JWT_SECRET
5. Deploy

## 8. Create Loom Video

1. Install Loom browser extension
2. Start recording (screen + camera + mic)
3. Demo these features in order:
   - Register a new user
   - Login with the user
   - Create a post with text only
   - Create a post with image
   - Like and unlike a post
   - Add a comment
   - Delete a comment
   - View profile
   - Follow another user (if multiple users exist)
   - View the feed
4. Keep recording under 5 minutes
5. Share with "Anyone with the link can view" permission

## Next Steps

Your SocialConnect application is now ready for submission!

Make sure to:
- Test all features thoroughly
- Clean up any console.logs
- Make meaningful git commits
- Write clear documentation
- Create a polished Loom video
- Submit via the assessment form

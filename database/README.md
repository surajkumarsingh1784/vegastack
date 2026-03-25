# Database Setup Instructions

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign in or create an account
3. Create a new project
4. Note down your project details:
   - Project URL
   - Anon/Public key
   - Service Role key (from Settings > API)

## 2. Run Database Schema

1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy the contents of `schema.sql`
4. Paste and run the SQL script
5. Verify all tables and triggers were created

## 3. Create Storage Buckets

### Avatars Bucket
1. Go to Storage in your Supabase dashboard
2. Create new bucket named `avatars`
3. Set it as **Public bucket**
4. Add policy for authenticated uploads:
```sql
CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

CREATE POLICY "Users can update their own avatars"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars');

CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars');
```

### Post Images Bucket
1. Create new bucket named `post-images`
2. Set it as **Public bucket**
3. Add similar policies for authenticated uploads

## 4. Configure Environment Variables

Create `.env.local` file in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
JWT_SECRET=generate-a-random-string-minimum-32-characters
```

### Generate JWT Secret
Run this command to generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 5. Verify Setup

Test your database connection by running:
```bash
npm run dev
```

The application should start on http://localhost:3000

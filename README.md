# SocialConnect

A social media platform built with Next.js, TypeScript, and Supabase.

## Features

- **Authentication**: JWT-based authentication with secure password hashing
- **User Profiles**: Create and manage user profiles with bio, avatar, and social stats
- **Posts**: Create, edit, and delete posts with text and image support
- **Social Interactions**: Like and comment on posts
- **Personalized Feed**: Chronological feed of posts
- **Follow System**: Follow/unfollow users and view followers/following lists (optional)
- **Image Upload**: Upload avatars and post images to Supabase Storage (optional)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: JWT with jose
- **File Storage**: Supabase Storage
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account and project
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd socialconnect
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
JWT_SECRET=your_jwt_secret_minimum_32_characters
```

4. Set up the database:
Run the SQL schema in your Supabase SQL editor (see `database/schema.sql`)

5. Create Supabase Storage buckets:
- Create bucket named `avatars` (public read, authenticated write)
- Create bucket named `post-images` (public read, authenticated write)

6. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
socialconnect/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── users/        # User management endpoints
│   │   ├── posts/        # Post management endpoints
│   │   └── feed/         # Feed endpoint
│   ├── (auth)/           # Auth pages (login, register)
│   ├── (app)/            # Protected app pages
│   └── layout.tsx
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── auth/             # Authentication components
│   ├── posts/            # Post-related components
│   └── profile/          # Profile components
├── lib/                   # Utility functions
│   ├── auth/             # Auth utilities (JWT, password)
│   ├── supabase/         # Supabase clients
│   ├── validations/      # Zod schemas
│   └── utils/            # Helper functions
├── types/                 # TypeScript type definitions
└── database/              # Database schema and migrations
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users` - List all users
- `GET /api/users/[user_id]` - Get user profile
- `PATCH /api/users/me` - Update own profile
- `POST /api/users/[user_id]/follow` - Follow user
- `DELETE /api/users/[user_id]/follow` - Unfollow user
- `GET /api/users/[user_id]/followers` - Get followers
- `GET /api/users/[user_id]/following` - Get following

### Posts
- `GET /api/posts` - List all posts (paginated)
- `POST /api/posts` - Create new post
- `GET /api/posts/[post_id]` - Get single post
- `PATCH /api/posts/[post_id]` - Update own post
- `DELETE /api/posts/[post_id]` - Delete own post
- `POST /api/posts/[post_id]/like` - Like post
- `DELETE /api/posts/[post_id]/like` - Unlike post
- `GET /api/posts/[post_id]/comments` - List comments
- `POST /api/posts/[post_id]/comments` - Add comment
- `DELETE /api/posts/[post_id]/comments/[comment_id]` - Delete own comment

### Feed
- `GET /api/feed` - Get personalized feed

## Database Schema

See `database/schema.sql` for the complete database schema including:
- Users table with profile fields
- Posts table with like/comment counts
- Likes table with unique constraint
- Comments table
- Follows table (optional)
- Database triggers for denormalized counts

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

### Linting
```bash
npm run lint
```

## Security

- Passwords are hashed using bcryptjs with 12 salt rounds
- JWT tokens with 7-day expiration
- Input validation using Zod schemas
- Authorization checks on protected endpoints
- File upload validation (type and size)
- Environment variables for sensitive data

## Contributing

This is a technical assessment project. Not open for contributions.

## License

ISC

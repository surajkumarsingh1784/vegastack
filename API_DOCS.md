# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## Authentication Endpoints

### Register User
**POST** `/api/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "email": "john@example.com",
  "username": "johndoe",
  "password": "securepassword123",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "username": "johndoe",
      "first_name": "John",
      "last_name": "Doe",
      "created_at": "2026-03-25T12:00:00Z"
    }
  },
  "message": "User registered successfully"
}
```

### Login
**POST** `/api/auth/login`

Authenticate and receive a JWT token.

**Request Body:**
```json
{
  "identifier": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "username": "johndoe",
      "first_name": "John",
      "last_name": "Doe"
    }
  },
  "message": "Login successful"
}
```

### Logout
**POST** `/api/auth/logout`

Logout (client-side token clearing).

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

## User Endpoints

### List Users
**GET** `/api/users?page=1&limit=20`

Get a paginated list of all users.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "username": "johndoe",
        "first_name": "John",
        "last_name": "Doe",
        "avatar_url": null,
        "bio": "Software developer",
        "created_at": "2026-03-25T12:00:00Z"
      }
    ],
    "page": 1,
    "limit": 20
  }
}
```

### Get User Profile
**GET** `/api/users/{user_id}`

Get detailed user profile with statistics.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "john@example.com",
    "username": "johndoe",
    "first_name": "John",
    "last_name": "Doe",
    "bio": "Software developer",
    "avatar_url": null,
    "website": "https://johndoe.com",
    "location": "New York, USA",
    "posts_count": 5,
    "followers_count": 10,
    "following_count": 8,
    "created_at": "2026-03-25T12:00:00Z"
  }
}
```

### Update Own Profile
**PATCH** `/api/users/me`

Update authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "bio": "Full-stack developer",
  "website": "https://johndoe.com",
  "location": "San Francisco, CA"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "john@example.com",
    "username": "johndoe",
    "bio": "Full-stack developer",
    "website": "https://johndoe.com",
    "location": "San Francisco, CA"
  },
  "message": "Profile updated successfully"
}
```

---

## Post Endpoints

### List Posts
**GET** `/api/posts?page=1&limit=20`

Get paginated list of all posts.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": "uuid",
        "content": "Hello world!",
        "image_url": "https://storage.url/image.jpg",
        "author_id": "uuid",
        "author": {
          "id": "uuid",
          "username": "johndoe",
          "first_name": "John",
          "last_name": "Doe",
          "avatar_url": null
        },
        "is_active": true,
        "like_count": 5,
        "comment_count": 2,
        "created_at": "2026-03-25T12:00:00Z"
      }
    ]
  }
}
```

### Create Post
**POST** `/api/posts`

Create a new post.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "content": "Hello world!",
  "image_url": "https://storage.url/image.jpg"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "content": "Hello world!",
    "image_url": "https://storage.url/image.jpg",
    "author_id": "uuid",
    "like_count": 0,
    "comment_count": 0,
    "created_at": "2026-03-25T12:00:00Z"
  },
  "message": "Post created successfully"
}
```

### Get Single Post
**GET** `/api/posts/{post_id}`

Get details of a specific post.

### Update Post
**PATCH** `/api/posts/{post_id}`

Update own post.

**Headers:** `Authorization: Bearer <token>`

### Delete Post
**DELETE** `/api/posts/{post_id}`

Delete own post.

**Headers:** `Authorization: Bearer <token>`

---

## Social Interaction Endpoints

### Like Post
**POST** `/api/posts/{post_id}/like`

Like a post.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Post liked successfully"
}
```

### Unlike Post
**DELETE** `/api/posts/{post_id}/like`

Remove like from a post.

**Headers:** `Authorization: Bearer <token>`

### Get Comments
**GET** `/api/posts/{post_id}/comments`

Get all comments for a post.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "comments": [
      {
        "id": "uuid",
        "content": "Great post!",
        "user_id": "uuid",
        "post_id": "uuid",
        "user": {
          "id": "uuid",
          "username": "janedoe",
          "first_name": "Jane",
          "last_name": "Doe",
          "avatar_url": null
        },
        "created_at": "2026-03-25T12:00:00Z"
      }
    ]
  }
}
```

### Add Comment
**POST** `/api/posts/{post_id}/comments`

Add a comment to a post.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "content": "Great post!"
}
```

### Delete Comment
**DELETE** `/api/posts/{post_id}/comments/{comment_id}`

Delete own comment.

**Headers:** `Authorization: Bearer <token>`

---

## Feed Endpoint

### Get Personalized Feed
**GET** `/api/feed?page=1&limit=20`

Get chronological feed of posts (from followed users if follow system is active).

**Headers:** `Authorization: Bearer <token>` (optional)

**Response:** Same format as List Posts

---

## Follow System Endpoints

### Follow User
**POST** `/api/users/{user_id}/follow`

Follow a user.

**Headers:** `Authorization: Bearer <token>`

### Unfollow User
**DELETE** `/api/users/{user_id}/follow`

Unfollow a user.

**Headers:** `Authorization: Bearer <token>`

### Get Followers
**GET** `/api/users/{user_id}/followers`

Get list of user's followers.

### Get Following
**GET** `/api/users/{user_id}/following`

Get list of users that this user follows.

---

## Image Upload Endpoint

### Upload Image
**POST** `/api/upload`

Upload an image to Supabase Storage.

**Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Form Data:**
- `file`: Image file (JPEG/PNG, max 2MB)
- `bucket`: Either "avatars" or "post-images"

**Response (200):**
```json
{
  "success": true,
  "data": {
    "url": "https://xxxxx.supabase.co/storage/v1/object/public/avatars/filename.jpg"
  },
  "message": "Image uploaded successfully"
}
```

---

## Error Responses

All endpoints return consistent error format:

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Validation error message"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Unauthorized"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": "You can only edit your own posts"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "Resource not found"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Internal server error"
}
```

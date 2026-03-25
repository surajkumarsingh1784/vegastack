export interface User {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  bio?: string;
  avatar_url?: string;
  website?: string;
  location?: string;
  last_login?: string;
  created_at: string;
  updated_at: string;
  posts_count?: number;
  followers_count?: number;
  following_count?: number;
}

export interface Post {
  id: string;
  content: string;
  image_url?: string;
  author_id: string;
  author?: User;
  is_active: boolean;
  like_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  is_liked_by_user?: boolean;
}

export interface Comment {
  id: string;
  content: string;
  user_id: string;
  post_id: string;
  user?: User;
  created_at: string;
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

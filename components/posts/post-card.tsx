'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { Post } from '@/types';

interface PostCardProps {
  post: Post;
  onDelete?: () => void;
  onLike?: () => void;
  currentUserId?: string;
}

export default function PostCard({ post, onDelete, onLike, currentUserId }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.is_liked_by_user || false);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: isLiked ? 'DELETE' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setIsLiked(!isLiked);
        setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
        if (onLike) onLike();
      }
    } catch (error) {
      console.error('Failed to toggle like');
    }

    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }

    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok && onDelete) {
        onDelete();
      }
    } catch (error) {
      console.error('Failed to delete post');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
              {post.author?.first_name?.[0]}{post.author?.last_name?.[0]}
            </div>
            <div>
              <a
                href={`/profile/${post.author_id}`}
                className="font-semibold hover:underline"
              >
                {post.author?.first_name} {post.author?.last_name}
              </a>
              <p className="text-xs text-gray-500">@{post.author?.username}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <p className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
            {currentUserId === post.author_id && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
        {post.image_url && (
          <img
            src={post.image_url}
            alt="Post image"
            className="mt-4 w-full rounded-lg object-cover max-h-96"
          />
        )}
      </CardContent>

      <CardFooter className="flex items-center space-x-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={loading || !currentUserId}
          className={isLiked ? 'text-red-500' : ''}
        >
          <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
          <span>{likeCount}</span>
        </Button>

        <a href={`/post/${post.id}`}>
          <Button variant="ghost" size="sm">
            <MessageCircle className="h-5 w-5" />
            <span>{post.comment_count}</span>
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

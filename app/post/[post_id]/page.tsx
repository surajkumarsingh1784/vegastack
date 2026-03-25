'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import Navbar from '@/components/layout/navbar';
import PostCard from '@/components/posts/post-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2 } from 'lucide-react';
import { Post, Comment } from '@/types';

export default function PostDetailPage({ params }: { params: Promise<{ post_id: string }> }) {
  const router = useRouter();
  const { post_id } = use(params);
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUserId(user.id);
    }

    fetchPost();
    fetchComments();
  }, [router, post_id]);

  const fetchPost = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/posts/${post_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setPost(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch post');
    }

    setLoading(false);
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/${post_id}/comments`);
      const data = await response.json();

      if (response.ok) {
        setComments(data.data.comments);
      }
    } catch (error) {
      console.error('Failed to fetch comments');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/posts/${post_id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (response.ok) {
        setNewComment('');
        fetchComments();
        fetchPost();
      }
    } catch (error) {
      console.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/posts/${post_id}/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchComments();
        fetchPost();
      }
    } catch (error) {
      console.error('Failed to delete comment');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p>Post not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <PostCard
          post={post}
          currentUserId={currentUserId || undefined}
          onDelete={() => router.push('/feed')}
          onLike={() => fetchPost()}
        />

        <Card>
          <CardHeader>
            <CardTitle>Comments ({comments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddComment} className="mb-6 space-y-4">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                required
                rows={3}
              />
              <Button type="submit">Add Comment</Button>
            </form>

            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="border-b pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold">
                        {comment.user?.first_name?.[0]}{comment.user?.last_name?.[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <a
                            href={`/profile/${comment.user_id}`}
                            className="font-semibold text-sm hover:underline"
                          >
                            {comment.user?.first_name} {comment.user?.last_name}
                          </a>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
                      </div>
                    </div>
                    {currentUserId === comment.user_id && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              {comments.length === 0 && (
                <p className="text-center text-gray-500 py-8">
                  No comments yet. Be the first to comment!
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import CreatePostForm from '@/components/posts/create-post-form';
import PostCard from '@/components/posts/post-card';
import { Card } from '@/components/ui/card';
import { Post } from '@/types';

export default function FeedPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token) {
      router.push('/login');
      return;
    }

    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUserId(user.id);
    }

    fetchFeed();
  }, [router]);

  const fetchFeed = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch('/api/feed', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setPosts(data.data.posts);
      }
    } catch (error) {
      console.error('Failed to fetch feed');
    }

    setLoading(false);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <CreatePostForm onPostCreated={fetchFeed} />

        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUserId || undefined}
              onDelete={fetchFeed}
              onLike={fetchFeed}
            />
          ))}

          {posts.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-gray-500">
                No posts yet. Create the first post!
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

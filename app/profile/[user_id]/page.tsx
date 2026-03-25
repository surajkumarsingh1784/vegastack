'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import PostCard from '@/components/posts/post-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Post } from '@/types';

export default function ProfilePage({ params }: { params: Promise<{ user_id: string }> }) {
  const router = useRouter();
  const { user_id } = use(params);
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const userStr = localStorage.getItem('user');
    if (userStr) {
      const currentUser = JSON.parse(userStr);
      setCurrentUserId(currentUser.id);
    }

    fetchProfile();
    fetchUserPosts();
  }, [router, user_id]);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`/api/users/${user_id}`);
      const data = await response.json();

      if (response.ok) {
        setUser(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch profile');
    }
  };

  const fetchUserPosts = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/posts?author_id=${user_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setPosts(data.data.posts.filter((p: Post) => p.author_id === user_id));
      }
    } catch (error) {
      console.error('Failed to fetch posts');
    }

    setLoading(false);
  };

  const handleFollow = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`/api/users/${user_id}/follow`, {
        method: isFollowing ? 'DELETE' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setIsFollowing(!isFollowing);
        fetchProfile();
      }
    } catch (error) {
      console.error('Failed to toggle follow');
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

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p>User not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-semibold">
                  {user.first_name?.[0]}{user.last_name?.[0]}
                </div>
                <div>
                  <CardTitle className="text-2xl">
                    {user.first_name} {user.last_name}
                  </CardTitle>
                  <p className="text-gray-500">@{user.username}</p>
                </div>
              </div>
              {currentUserId && currentUserId !== user_id && (
                <Button onClick={handleFollow}>
                  {isFollowing ? 'Unfollow' : 'Follow'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {user.bio && <p className="text-gray-700 mb-4">{user.bio}</p>}

            <div className="flex space-x-6 text-sm">
              <div>
                <span className="font-semibold">{user.posts_count || 0}</span>
                <span className="text-gray-500 ml-1">Posts</span>
              </div>
              <div>
                <span className="font-semibold">{user.followers_count || 0}</span>
                <span className="text-gray-500 ml-1">Followers</span>
              </div>
              <div>
                <span className="font-semibold">{user.following_count || 0}</span>
                <span className="text-gray-500 ml-1">Following</span>
              </div>
            </div>

            {user.website && (
              <p className="mt-4 text-sm">
                <span className="text-gray-500">Website:</span>{' '}
                <a href={user.website} target="_blank" className="text-blue-600 hover:underline">
                  {user.website}
                </a>
              </p>
            )}

            {user.location && (
              <p className="text-sm">
                <span className="text-gray-500">Location:</span> {user.location}
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Posts</h2>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUserId || undefined}
              onDelete={() => fetchUserPosts()}
            />
          ))}

          {posts.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-gray-500">No posts yet</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

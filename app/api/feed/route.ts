import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    const authHeader = request.headers.get('authorization');
    let currentUserId: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      const auth = await authenticateRequest(request);
      if (!(auth instanceof NextResponse)) {
        currentUserId = auth.userId;
      }
    }

    let query = supabaseServer
      .from('posts')
      .select(`
        *,
        author:author_id (
          id,
          username,
          first_name,
          last_name,
          avatar_url
        )
      `)
      .eq('is_active', true);

    if (currentUserId) {
      const { data: following } = await supabaseServer
        .from('follows')
        .select('following_id')
        .eq('follower_id', currentUserId);

      if (following && following.length > 0) {
        const followingIds = following.map((f) => f.following_id);
        followingIds.push(currentUserId);
        query = query.in('author_id', followingIds);
      }
    }

    const { data: posts, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse('Failed to fetch feed', 500);
    }

    if (currentUserId) {
      const postIds = posts.map((p) => p.id);
      if (postIds.length > 0) {
        const { data: userLikes } = await supabaseServer
          .from('likes')
          .select('post_id')
          .eq('user_id', currentUserId)
          .in('post_id', postIds);

        const likedPostIds = new Set(userLikes?.map((l) => l.post_id) || []);

        posts.forEach((post: any) => {
          post.is_liked_by_user = likedPostIds.has(post.id);
        });
      }
    }

    return successResponse({ posts, page, limit });
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

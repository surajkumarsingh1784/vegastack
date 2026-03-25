import { NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ user_id: string }> }
) {
  try {
    const { user_id } = await params;

    const { data: user, error: userError } = await supabaseServer
      .from('users')
      .select('id, email, username, first_name, last_name, bio, avatar_url, website, location, created_at')
      .eq('id', user_id)
      .maybeSingle();

    if (userError || !user) {
      return errorResponse('User not found', 404);
    }

    const { count: postsCount } = await supabaseServer
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', user_id)
      .eq('is_active', true);

    const { count: followersCount } = await supabaseServer
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('following_id', user_id);

    const { count: followingCount } = await supabaseServer
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', user_id);

    const userWithStats = {
      ...user,
      posts_count: postsCount || 0,
      followers_count: followersCount || 0,
      following_count: followingCount || 0,
    };

    return successResponse(userWithStats);
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

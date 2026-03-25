import { NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ user_id: string }> }
) {
  try {
    const { user_id } = await params;

    const { data: following, error } = await supabaseServer
      .from('follows')
      .select(`
        following_id,
        created_at,
        following:following_id (
          id,
          username,
          first_name,
          last_name,
          avatar_url,
          bio
        )
      `)
      .eq('follower_id', user_id)
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse('Failed to fetch following', 500);
    }

    const formattedFollowing = following.map((f: any) => ({
      ...f.following,
      followed_at: f.created_at,
    }));

    return successResponse({ following: formattedFollowing });
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

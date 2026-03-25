import { NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ user_id: string }> }
) {
  try {
    const { user_id } = await params;

    const { data: followers, error } = await supabaseServer
      .from('follows')
      .select(`
        follower_id,
        created_at,
        follower:follower_id (
          id,
          username,
          first_name,
          last_name,
          avatar_url,
          bio
        )
      `)
      .eq('following_id', user_id)
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse('Failed to fetch followers', 500);
    }

    const formattedFollowers = followers.map((f: any) => ({
      ...f.follower,
      followed_at: f.created_at,
    }));

    return successResponse({ followers: formattedFollowers });
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

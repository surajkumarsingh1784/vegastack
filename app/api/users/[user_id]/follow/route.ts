import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const { user_id } = await params;

    if (auth.userId === user_id) {
      return errorResponse('Cannot follow yourself', 400);
    }

    const { data: targetUser } = await supabaseServer
      .from('users')
      .select('id')
      .eq('id', user_id)
      .maybeSingle();

    if (!targetUser) {
      return errorResponse('User not found', 404);
    }

    const { data: existingFollow } = await supabaseServer
      .from('follows')
      .select('id')
      .eq('follower_id', auth.userId)
      .eq('following_id', user_id)
      .maybeSingle();

    if (existingFollow) {
      return errorResponse('Already following this user', 400);
    }

    const { error } = await supabaseServer
      .from('follows')
      .insert({
        follower_id: auth.userId,
        following_id: user_id,
      });

    if (error) {
      return errorResponse('Failed to follow user', 500);
    }

    return successResponse(null, 'User followed successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const { user_id } = await params;

    const { error } = await supabaseServer
      .from('follows')
      .delete()
      .eq('follower_id', auth.userId)
      .eq('following_id', user_id);

    if (error) {
      return errorResponse('Failed to unfollow user', 500);
    }

    return successResponse(null, 'User unfollowed successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

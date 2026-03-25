import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ post_id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const { post_id } = await params;

    const { data: post } = await supabaseServer
      .from('posts')
      .select('id')
      .eq('id', post_id)
      .eq('is_active', true)
      .maybeSingle();

    if (!post) {
      return errorResponse('Post not found', 404);
    }

    const { data: existingLike } = await supabaseServer
      .from('likes')
      .select('id')
      .eq('user_id', auth.userId)
      .eq('post_id', post_id)
      .maybeSingle();

    if (existingLike) {
      return errorResponse('Post already liked', 400);
    }

    const { error } = await supabaseServer
      .from('likes')
      .insert({
        user_id: auth.userId,
        post_id,
      });

    if (error) {
      return errorResponse('Failed to like post', 500);
    }

    return successResponse(null, 'Post liked successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ post_id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const { post_id } = await params;

    const { error } = await supabaseServer
      .from('likes')
      .delete()
      .eq('user_id', auth.userId)
      .eq('post_id', post_id);

    if (error) {
      return errorResponse('Failed to unlike post', 500);
    }

    return successResponse(null, 'Post unliked successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { createCommentSchema } from '@/lib/validations/post';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ post_id: string }> }
) {
  try {
    const { post_id } = await params;

    const { data: comments, error } = await supabaseServer
      .from('comments')
      .select(`
        *,
        user:user_id (
          id,
          username,
          first_name,
          last_name,
          avatar_url
        )
      `)
      .eq('post_id', post_id)
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse('Failed to fetch comments', 500);
    }

    return successResponse({ comments });
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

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
    const body = await request.json();

    const validation = createCommentSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message, 400);
    }

    const { data: post } = await supabaseServer
      .from('posts')
      .select('id')
      .eq('id', post_id)
      .eq('is_active', true)
      .maybeSingle();

    if (!post) {
      return errorResponse('Post not found', 404);
    }

    const { data: newComment, error } = await supabaseServer
      .from('comments')
      .insert({
        content: validation.data.content,
        user_id: auth.userId,
        post_id,
      })
      .select(`
        *,
        user:user_id (
          id,
          username,
          first_name,
          last_name,
          avatar_url
        )
      `)
      .single();

    if (error) {
      return errorResponse('Failed to create comment', 500);
    }

    return successResponse(newComment, 'Comment added successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { updatePostSchema } from '@/lib/validations/post';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ post_id: string }> }
) {
  try {
    const { post_id } = await params;

    const { data: post, error } = await supabaseServer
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
      .eq('id', post_id)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !post) {
      return errorResponse('Post not found', 404);
    }

    return successResponse(post);
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

export async function PATCH(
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

    const validation = updatePostSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message, 400);
    }

    const { data: existingPost } = await supabaseServer
      .from('posts')
      .select('author_id')
      .eq('id', post_id)
      .maybeSingle();

    if (!existingPost) {
      return errorResponse('Post not found', 404);
    }

    if (existingPost.author_id !== auth.userId) {
      return errorResponse('You can only edit your own posts', 403);
    }

    const updateData: any = {};
    if (validation.data.content !== undefined) updateData.content = validation.data.content;
    if (validation.data.image_url !== undefined) updateData.image_url = validation.data.image_url;

    const { data: updatedPost, error } = await supabaseServer
      .from('posts')
      .update(updateData)
      .eq('id', post_id)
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
      .single();

    if (error) {
      return errorResponse('Failed to update post', 500);
    }

    return successResponse(updatedPost, 'Post updated successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ post_id: string }> }
) {
  return PATCH(request, { params });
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

    const { data: existingPost } = await supabaseServer
      .from('posts')
      .select('author_id')
      .eq('id', post_id)
      .maybeSingle();

    if (!existingPost) {
      return errorResponse('Post not found', 404);
    }

    if (existingPost.author_id !== auth.userId) {
      return errorResponse('You can only delete your own posts', 403);
    }

    const { error } = await supabaseServer
      .from('posts')
      .delete()
      .eq('id', post_id);

    if (error) {
      return errorResponse('Failed to delete post', 500);
    }

    return successResponse(null, 'Post deleted successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

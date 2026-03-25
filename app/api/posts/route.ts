import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { createPostSchema } from '@/lib/validations/post';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    const { data: posts, error } = await supabaseServer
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
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse('Failed to fetch posts', 500);
    }

    return successResponse({ posts, page, limit });
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const body = await request.json();

    const validation = createPostSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message, 400);
    }

    const { content, image_url } = validation.data;

    const { data: newPost, error } = await supabaseServer
      .from('posts')
      .insert({
        content,
        image_url: image_url || null,
        author_id: auth.userId,
      })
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
      return errorResponse('Failed to create post', 500);
    }

    return successResponse(newPost, 'Post created successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

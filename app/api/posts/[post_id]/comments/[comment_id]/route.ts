import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ post_id: string; comment_id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const { comment_id } = await params;

    const { data: existingComment } = await supabaseServer
      .from('comments')
      .select('user_id')
      .eq('id', comment_id)
      .maybeSingle();

    if (!existingComment) {
      return errorResponse('Comment not found', 404);
    }

    if (existingComment.user_id !== auth.userId) {
      return errorResponse('You can only delete your own comments', 403);
    }

    const { error } = await supabaseServer
      .from('comments')
      .delete()
      .eq('id', comment_id);

    if (error) {
      return errorResponse('Failed to delete comment', 500);
    }

    return successResponse(null, 'Comment deleted successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

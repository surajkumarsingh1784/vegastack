import { NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    const { data: users, error } = await supabaseServer
      .from('users')
      .select('id, username, first_name, last_name, avatar_url, bio, created_at')
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse('Failed to fetch users', 500);
    }

    return successResponse({ users, page, limit });
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

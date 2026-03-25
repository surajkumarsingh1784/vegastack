import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { updateProfileSchema } from '@/lib/validations/user';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function PATCH(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const body = await request.json();

    const validation = updateProfileSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message, 400);
    }

    const updateData: any = {};
    if (validation.data.bio !== undefined) updateData.bio = validation.data.bio;
    if (validation.data.avatar_url !== undefined) updateData.avatar_url = validation.data.avatar_url;
    if (validation.data.website !== undefined) updateData.website = validation.data.website;
    if (validation.data.location !== undefined) updateData.location = validation.data.location;

    const { data: updatedUser, error } = await supabaseServer
      .from('users')
      .update(updateData)
      .eq('id', auth.userId)
      .select('id, email, username, first_name, last_name, bio, avatar_url, website, location, created_at, updated_at')
      .single();

    if (error) {
      return errorResponse('Failed to update profile', 500);
    }

    return successResponse(updatedUser, 'Profile updated successfully');
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

export async function PUT(request: NextRequest) {
  return PATCH(request);
}

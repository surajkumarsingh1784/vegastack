import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/auth/middleware';
import { supabaseAdmin } from '@/lib/supabase/client';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png'];

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (auth instanceof NextResponse) {
    return auth;
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const bucketType = formData.get('bucket') as 'avatars' | 'post-images';

    if (!file) {
      return errorResponse('No file provided', 400);
    }

    if (!bucketType || !['avatars', 'post-images'].includes(bucketType)) {
      return errorResponse('Invalid bucket type', 400);
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return errorResponse('Only JPEG and PNG images are allowed', 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse('Image size must be less than 2MB', 400);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${auth.userId}-${Date.now()}.${fileExt}`;

    // Convert File to ArrayBuffer for Supabase
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(bucketType)
      .upload(fileName, buffer, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return errorResponse(`Failed to upload image: ${uploadError.message}`, 500);
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(bucketType)
      .getPublicUrl(uploadData.path);

    return successResponse(
      { url: urlData.publicUrl },
      'Image uploaded successfully'
    );
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

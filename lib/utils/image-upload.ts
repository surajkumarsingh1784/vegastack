import { supabase } from '@/lib/supabase/client';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png'];

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPEG and PNG images are allowed' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'Image size must be less than 2MB' };
  }

  return { valid: true };
}

export async function uploadImage(
  file: File,
  bucket: 'avatars' | 'post-images',
  userId: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    return { success: false, error: 'Failed to upload image' };
  }

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return { success: true, url: urlData.publicUrl };
}

export async function deleteImage(
  url: string,
  bucket: 'avatars' | 'post-images'
): Promise<{ success: boolean; error?: string }> {
  try {
    const path = url.split(`/${bucket}/`)[1];
    if (!path) {
      return { success: false, error: 'Invalid image URL' };
    }

    const { error } = await supabase.storage.from(bucket).remove([path]);

    if (error) {
      return { success: false, error: 'Failed to delete image' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete image' };
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { hashPassword } from '@/lib/auth/password';
import { registerSchema } from '@/lib/validations/auth';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message, 400);
    }

    const { email, username, password, first_name, last_name } = validation.data;

    const { data: existingUser, error: checkError } = await supabaseServer
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .maybeSingle();

    if (checkError) {
      return errorResponse('Database error', 500);
    }

    if (existingUser) {
      return errorResponse('Email or username already exists', 400);
    }

    const passwordHash = await hashPassword(password);

    const { data: newUser, error: insertError } = await supabaseServer
      .from('users')
      .insert({
        email,
        username,
        password_hash: passwordHash,
        first_name,
        last_name,
      })
      .select('id, email, username, first_name, last_name, created_at')
      .single();

    if (insertError) {
      return errorResponse('Failed to create user', 500);
    }

    return successResponse(
      { user: newUser },
      'User registered successfully'
    );
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

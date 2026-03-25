import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { verifyPassword } from '@/lib/auth/password';
import { generateToken } from '@/lib/auth/jwt';
import { loginSchema } from '@/lib/validations/auth';
import { errorResponse, successResponse } from '@/lib/utils/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message, 400);
    }

    const { identifier, password } = validation.data;

    const { data: user, error: fetchError } = await supabaseServer
      .from('users')
      .select('*')
      .or(`email.eq.${identifier},username.eq.${identifier}`)
      .maybeSingle();

    if (fetchError || !user) {
      return errorResponse('Invalid credentials', 401);
    }

    const isPasswordValid = await verifyPassword(password, user.password_hash);

    if (!isPasswordValid) {
      return errorResponse('Invalid credentials', 401);
    }

    await supabaseServer
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id);

    const token = await generateToken(user.id);

    const { password_hash, ...userWithoutPassword } = user;

    return successResponse(
      {
        token,
        user: userWithoutPassword,
      },
      'Login successful'
    );
  } catch (error) {
    return errorResponse('Internal server error', 500);
  }
}

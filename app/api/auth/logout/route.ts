import { NextRequest, NextResponse } from 'next/server';
import { successResponse } from '@/lib/utils/api-response';

export async function POST(request: NextRequest) {
  return successResponse(null, 'Logout successful');
}

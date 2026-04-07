import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { clearSession } from '@/lib/server/authRepo';

const SESSION_TOKEN_COOKIE = 'dashboard_session_token';
const SESSION_USER_COOKIE = 'dashboard_session_user';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_TOKEN_COOKIE)?.value;

    if (token) {
      await clearSession(token);
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_TOKEN_COOKIE, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    });
    response.cookies.set(SESSION_USER_COOKIE, '', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    console.error('POST /api/auth/logout failed', error);
    return NextResponse.json(
      { message: 'Failed to sign out.' },
      { status: 500 }
    );
  }
}

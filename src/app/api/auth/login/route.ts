import { NextRequest, NextResponse } from 'next/server';
import { loginUser } from '@/lib/server/authRepo';

const SESSION_TOKEN_COOKIE = 'dashboard_session_token';
const SESSION_USER_COOKIE = 'dashboard_session_user';

type SessionUserCookie = {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'Admin' | 'Viewer' | 'Manager';
  };
  expiresAt: number;
};

function toBase64Json(value: SessionUserCookie) {
  return Buffer.from(JSON.stringify(value), 'utf-8').toString('base64url');
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };

    const result = await loginUser(
      body.email ?? '',
      body.password ?? '',
      Boolean(body.rememberMe)
    );

    if (result.error) {
      return NextResponse.json({ message: result.error }, { status: 400 });
    }

    const response = NextResponse.json({ user: result.user });

    response.cookies.set(SESSION_TOKEN_COOKIE, result.token!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(result.expiresAt!),
    });

    response.cookies.set(
      SESSION_USER_COOKIE,
      toBase64Json({
        user: result.user!,
        expiresAt: result.expiresAt!,
      }),
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        expires: new Date(result.expiresAt!),
      }
    );

    return response;
  } catch (error) {
    console.error('POST /api/auth/login failed', error);
    return NextResponse.json(
      { message: 'Failed to sign in.' },
      { status: 500 }
    );
  }
}

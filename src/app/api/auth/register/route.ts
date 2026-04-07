import { NextRequest, NextResponse } from 'next/server';
import { registerUser, RegisterUserInput } from '@/lib/server/authRepo';

export async function POST(request: NextRequest) {
  try {
    const input = (await request.json()) as RegisterUserInput;
    const result = await registerUser(input);

    if (result.error) {
      return NextResponse.json({ message: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('POST /api/auth/register failed', error);
    return NextResponse.json(
      { message: 'Failed to register user.' },
      { status: 500 }
    );
  }
}

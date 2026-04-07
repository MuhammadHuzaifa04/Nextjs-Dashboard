import { NextRequest, NextResponse } from 'next/server';
import {
  addActivityLog,
  clearActivityLogs,
  listActivityLogs,
  ActivityLogInput,
} from '@/lib/server/activityRepo';

export const dynamic = 'force-dynamic'; //?

export async function GET() {
  try {
    const logs = await listActivityLogs();
    return NextResponse.json({ logs });
  } catch (error) {
    console.error('GET /api/activity-logs failed', error);
    return NextResponse.json(
      { message: 'Failed to load activity logs.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as ActivityLogInput;
    if (!payload?.action?.trim()) {
      return NextResponse.json(
        { message: 'Action is required.' },
        { status: 400 }
      );
    }

    if (!payload?.subject?.trim()) {
      return NextResponse.json(
        { message: 'Subject is required.' },
        { status: 400 }
      );
    }

    if (!payload?.by?.trim()) {
      return NextResponse.json(
        { message: 'Actor is required.' },
        { status: 400 }
      );
    }

    const log = await addActivityLog(payload);
    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    console.error('POST /api/activity-logs failed', error);
    return NextResponse.json(
      { message: 'Failed to save activity log.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await clearActivityLogs();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/activity-logs failed', error);
    return NextResponse.json(
      { message: 'Failed to clear activity logs.' },
      { status: 500 }
    );
  }
}

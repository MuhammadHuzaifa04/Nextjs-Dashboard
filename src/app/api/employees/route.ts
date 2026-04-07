import { NextRequest, NextResponse } from 'next/server';
import { createEmployee, listEmployees } from '@/lib/server/employeesRepo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const employees = await listEmployees();
    return NextResponse.json({ employees });
  } catch (error) {
    console.error('GET /api/employees failed', error);
    return NextResponse.json(
      { message: 'Failed to load employees.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      employee_name?: string;
      employee_age?: string;
      employee_salary?: string;
      status?: 'Active' | 'On leave' | 'Inactive';
      employee_email?: string;
      employee_phone?: string;
      employee_role?: string;
      employee_department?: string;
      employee_start_date?: string;
    };

    if (!body.employee_name?.trim()) {
      return NextResponse.json(
        { message: 'Name is required.' },
        { status: 400 }
      );
    }

    if (!body.employee_age || Number(body.employee_age) <= 0) {
      return NextResponse.json(
        { message: 'Valid age is required.' },
        { status: 400 }
      );
    }

    if (!body.employee_salary || Number(body.employee_salary) <= 0) {
      return NextResponse.json(
        { message: 'Valid salary is required.' },
        { status: 400 }
      );
    }

    const employee = await createEmployee({
      employee_name: body.employee_name,
      employee_age: String(body.employee_age),
      employee_salary: String(body.employee_salary),
      status: body.status ?? 'Active',
      employee_email: body.employee_email,
      employee_phone: body.employee_phone,
      employee_role: body.employee_role,
      employee_department: body.employee_department,
      employee_start_date: body.employee_start_date,
    });

    return NextResponse.json({ employee }, { status: 201 });
  } catch (error) {
    console.error('POST /api/employees failed', error);
    return NextResponse.json(
      { message: 'Failed to create employee.' },
      { status: 500 }
    );
  }
}

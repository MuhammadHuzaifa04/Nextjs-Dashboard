import { NextRequest, NextResponse } from 'next/server';
import { deleteEmployee, updateEmployee } from '@/lib/server/employeesRepo';

function parseEmployeeId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext<'/api/employees/[id]'>
) {
  try {
    const params = await context.params;
    const id = parseEmployeeId(params.id);

    if (!id) {
      return NextResponse.json(
        { message: 'Invalid employee id.' },
        { status: 400 }
      );
    }

    const patch = (await request.json()) as {
      employee_name?: string;
      employee_salary?: string;
      employee_age?: string;
      status?: 'Active' | 'On leave' | 'Inactive';
      employee_email?: string;
      employee_phone?: string;
      employee_role?: string;
      employee_department?: string;
      employee_start_date?: string;
    };

    const updated = await updateEmployee(id, patch);
    if (!updated) {
      return NextResponse.json(
        { message: 'Employee not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ employee: updated });
  } catch (error) {
    console.error('PATCH /api/employees/[id] failed', error);
    return NextResponse.json(
      { message: 'Failed to update employee.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/employees/[id]'>
) {
  try {
    const params = await context.params;
    const id = parseEmployeeId(params.id);

    if (!id) {
      return NextResponse.json(
        { message: 'Invalid employee id.' },
        { status: 400 }
      );
    }

    const deleted = await deleteEmployee(id);
    if (!deleted) {
      return NextResponse.json(
        { message: 'Employee not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/employees/[id] failed', error);
    return NextResponse.json(
      { message: 'Failed to delete employee.' },
      { status: 500 }
    );
  }
}

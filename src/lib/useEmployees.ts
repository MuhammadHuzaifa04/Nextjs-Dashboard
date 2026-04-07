'use client';

import { useEffect, useState } from 'react';
import { Employee } from './employeeData';
import { getSessionUser } from './auth';
import { appendActivityLog } from './activity';

function getActorName() {
  const actor = getSessionUser();
  return actor ? `${actor.firstName} ${actor.lastName}` : 'System';
}

function formatCurrency(value?: string) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return value ?? '';
  return `$${parsed.toLocaleString()}`;
}

function summarizeEmployeeUpdate(
  previous: Employee | undefined,
  patch: Partial<Employee>
) {
  const employeeName =
    patch.employee_name ?? previous?.employee_name ?? 'Employee';
  const changes: string[] = [];

  if (patch.employee_name && patch.employee_name !== previous?.employee_name) {
    changes.push(`name changed to ${patch.employee_name}`);
  }
  if (
    patch.employee_salary &&
    patch.employee_salary !== previous?.employee_salary
  ) {
    changes.push(
      `salary ${formatCurrency(previous?.employee_salary)} → ${formatCurrency(patch.employee_salary)}`
    );
  }
  if (patch.employee_age && patch.employee_age !== previous?.employee_age) {
    changes.push(
      `age ${previous?.employee_age ?? 'unknown'} → ${patch.employee_age}`
    );
  }
  if (patch.status && patch.status !== previous?.status) {
    changes.push(`status ${previous?.status ?? 'unknown'} → ${patch.status}`);
  }
  if (
    patch.employee_department &&
    patch.employee_department !== previous?.employee_department
  ) {
    changes.push(`department updated`);
  }

  return changes.length > 0
    ? `${employeeName} (${changes.join(', ')})`
    : `${employeeName} updated`;
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/employees', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = (await response.json()) as {
        employees?: Employee[];
        message?: string;
      };

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      setEmployees(Array.isArray(data.employees) ? data.employees : []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const addEmployee = async (
    newEmployee: Omit<Employee, 'id' | 'profile_image'>
  ) => {
    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newEmployee),
      });

      const data = (await response.json()) as {
        employee?: Employee;
        message?: string;
      };

      if (!response.ok || !data.employee) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      setEmployees(prev => [data.employee as Employee, ...prev]);
      appendActivityLog({
        action: 'Added employee',
        subject: data.employee.employee_name,
        by: getActorName(),
        type: 'success',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add employee.');
      throw err;
    }
  };

  const updateEmployee = async (
    id: number,
    updatedEmployee: Partial<Employee>
  ) => {
    try {
      const existingEmployee = employees.find(e => e.id === id);
      const response = await fetch(`/api/employees/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedEmployee),
      });

      const data = (await response.json()) as {
        employee?: Employee;
        message?: string;
      };

      if (!response.ok || !data.employee) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      setEmployees(prev => prev.map(e => (e.id === id ? data.employee! : e)));

      appendActivityLog({
        action: 'Edited employee',
        subject: summarizeEmployeeUpdate(existingEmployee, updatedEmployee),
        by: getActorName(),
        type: 'info',
      });
    } catch (err) {
      console.error('Failed to update employee', err);
      setError(
        err instanceof Error ? err.message : 'Failed to update employee.'
      );
      throw err;
    }
  };

  const deleteEmployee = async (id: number) => {
    try {
      const deletedEmployee = employees.find(e => e.id === id);
      const response = await fetch(`/api/employees/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      setEmployees(prev => prev.filter(e => e.id !== id));

      appendActivityLog({
        action: 'Deleted employee',
        subject: deletedEmployee?.employee_name ?? `Employee #${id}`,
        by: getActorName(),
        type: 'danger',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete employee.'
      );
      throw err;
    }
  };

  return {
    employees,
    loading,
    error,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    refetch: fetchEmployees,
  };
}

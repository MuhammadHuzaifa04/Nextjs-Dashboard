'use client';

import { useEffect, useState } from 'react';
import { Employee, seedEmployees } from './employeeData';
import { getSessionUser } from './auth';
import { appendActivityLog } from './activity';

const DUMMY_USERS_API = 'https://dummyjson.com/users';
const LOCAL_EMPLOYEES_KEY = 'local_employees';
const LOCAL_EMPLOYEE_UPDATES_KEY = 'employee_updates';
const LOCAL_EMPLOYEE_ID_SEQ_KEY = 'local_employee_id_seq';
const LOCAL_API_EMPLOYEES_KEY = 'api_employees_snapshot';

function generateLocalEmployeeId() {
  // Use a persistent negative sequence to guarantee unique ids for local records.
  const current = Number(localStorage.getItem(LOCAL_EMPLOYEE_ID_SEQ_KEY));
  const next = Number.isFinite(current) && current < 0 ? current - 1 : -1;
  localStorage.setItem(LOCAL_EMPLOYEE_ID_SEQ_KEY, String(next));
  return next;
}

type DummyJsonUser = {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  image?: string;
};

type DummyJsonUsersResponse = {
  users: DummyJsonUser[];
};

function deriveStatus(user: DummyJsonUser): Employee['status'] {
  if (user.age >= 60) return 'On leave';
  if (user.id % 7 === 0) return 'Inactive';
  return 'Active';
}

function deriveSalary(user: DummyJsonUser): string {
  const salary = 50000 + user.age * 2200 + user.id * 350;
  return String(salary);
}

function mapDummyUserToEmployee(user: DummyJsonUser): Employee {
  return {
    id: user.id,
    employee_name: `${user.firstName} ${user.lastName}`,
    employee_salary: deriveSalary(user),
    employee_age: String(user.age),
    profile_image: user.image ?? '',
    status: deriveStatus(user),
  };
}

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
  const [employees, setEmployees] = useState<Employee[]>(seedEmployees);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${DUMMY_USERS_API}?limit=100`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const data = (await response.json()) as DummyJsonUsersResponse;

      if (Array.isArray(data.users)) {
        const apiEmployees = data.users.map(mapDummyUserToEmployee);
        saveApiEmployeesSnapshot(apiEmployees);
        // Merge API users with locally-added users, keeping local data for duplicate ids.
        const localEmployees = getLocalEmployees();
        const mergedEmployees = applyEmployeeUpdates(
          mergeEmployees(localEmployees, apiEmployees)
        );
        setEmployees(mergedEmployees);
        setError(null);
      } else {
        throw new Error('Invalid API response structure');
      }
    } catch (err) {
      // Fallback to last successful API snapshot + local employees.
      const localEmployees = getLocalEmployees();
      const apiSnapshot = getApiEmployeesSnapshot();
      const fallbackBase = apiSnapshot.length > 0 ? apiSnapshot : seedEmployees;
      const fallbackEmployees = mergeEmployees(localEmployees, fallbackBase);
      setEmployees(applyEmployeeUpdates(fallbackEmployees));
      // If local fallback data is available, keep the page usable instead of showing a hard error state.
      if (fallbackEmployees.length > 0) {
        setError(null);
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    } finally {
      setLoading(false);
    }
  };

  const mergeEmployees = (
    localEmployees: Employee[],
    apiEmployees: Employee[]
  ) => {
    const byId = new Map<number, Employee>();

    for (const employee of apiEmployees) {
      byId.set(employee.id, employee);
    }

    for (const employee of localEmployees) {
      byId.set(employee.id, employee);
    }

    return Array.from(byId.values());
  };

  const getApiEmployeesSnapshot = (): Employee[] => {
    try {
      const stored = localStorage.getItem(LOCAL_API_EMPLOYEES_KEY);
      return stored ? (JSON.parse(stored) as Employee[]) : [];
    } catch {
      return [];
    }
  };

  const saveApiEmployeesSnapshot = (apiEmployees: Employee[]) => {
    try {
      localStorage.setItem(
        LOCAL_API_EMPLOYEES_KEY,
        JSON.stringify(apiEmployees)
      );
    } catch (err) {
      console.error('Failed to save API employees snapshot', err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const getLocalEmployees = (): Employee[] => {
    try {
      const stored = localStorage.getItem(LOCAL_EMPLOYEES_KEY);
      const parsed = stored ? (JSON.parse(stored) as Employee[]) : [];

      const usedIds = new Set<number>();
      let hadDuplicateId = false;

      const normalized = parsed.map(employee => {
        if (usedIds.has(employee.id)) {
          hadDuplicateId = true;
          return { ...employee, id: generateLocalEmployeeId() };
        }

        usedIds.add(employee.id);
        return employee;
      });

      if (hadDuplicateId) {
        saveLocalEmployees(normalized);
      }

      return normalized;
    } catch {
      return [];
    }
  };

  const saveLocalEmployees = (emps: Employee[]) => {
    try {
      localStorage.setItem(LOCAL_EMPLOYEES_KEY, JSON.stringify(emps));
    } catch (err) {
      console.error('Failed to save local employees', err);
    }
  };

  const getEmployeeUpdates = (): Record<string, Partial<Employee>> => {
    try {
      const stored = localStorage.getItem(LOCAL_EMPLOYEE_UPDATES_KEY);
      return stored
        ? (JSON.parse(stored) as Record<string, Partial<Employee>>)
        : {};
    } catch {
      return {};
    }
  };

  const saveEmployeeUpdates = (updates: Record<string, Partial<Employee>>) => {
    try {
      localStorage.setItem(LOCAL_EMPLOYEE_UPDATES_KEY, JSON.stringify(updates));
    } catch (err) {
      console.error('Failed to save employee updates', err);
    }
  };

  const applyEmployeeUpdates = (list: Employee[]): Employee[] => {
    const updates = getEmployeeUpdates();
    return list.map(employee => {
      const patch = updates[String(employee.id)];
      return patch ? { ...employee, ...patch } : employee;
    });
  };

  const addEmployee = async (
    newEmployee: Omit<Employee, 'id' | 'profile_image'>
  ) => {
    try {
      const [firstName, ...rest] = newEmployee.employee_name.trim().split(' ');
      const lastName = rest.join(' ') || 'Employee';

      const response = await fetch(`${DUMMY_USERS_API}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName,
          lastName,
          age: Number(newEmployee.employee_age),
        }),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const createdUser = (await response.json()) as Partial<DummyJsonUser>;
      const newEmployeeFromApi: Employee = {
        id: generateLocalEmployeeId(),
        employee_name:
          `${createdUser.firstName ?? firstName} ${createdUser.lastName ?? lastName}`.trim(),
        employee_salary: newEmployee.employee_salary,
        employee_age: String(createdUser.age ?? newEmployee.employee_age),
        profile_image: createdUser.image ?? '',
        status: newEmployee.status,
        employee_email: newEmployee.employee_email,
        employee_phone: newEmployee.employee_phone,
        employee_role: newEmployee.employee_role,
        employee_department: newEmployee.employee_department,
        employee_start_date: newEmployee.employee_start_date,
      };

      // Update both state and localStorage
      setEmployees(prev => [newEmployeeFromApi, ...prev]);
      const localEmps = getLocalEmployees();
      saveLocalEmployees([newEmployeeFromApi, ...localEmps]);
      appendActivityLog({
        action: 'Added employee',
        subject: newEmployeeFromApi.employee_name,
        by: getActorName(),
        type: 'success',
      });
    } catch {
      // Fallback: add locally
      const localEmployee: Employee = {
        id: generateLocalEmployeeId(),
        ...newEmployee,
        profile_image: '',
      };
      setEmployees(prev => [localEmployee, ...prev]);
      const localEmps = getLocalEmployees();
      saveLocalEmployees([localEmployee, ...localEmps]);
      appendActivityLog({
        action: 'Added employee',
        subject: localEmployee.employee_name,
        by: getActorName(),
        type: 'success',
      });
    }
  };

  const updateEmployee = async (
    id: number,
    updatedEmployee: Partial<Employee>
  ) => {
    try {
      const existingEmployee = employees.find(e => e.id === id);
      const updates = getEmployeeUpdates();
      updates[String(id)] = {
        ...(updates[String(id)] || {}),
        ...updatedEmployee,
      };
      saveEmployeeUpdates(updates);

      setEmployees(prev => {
        const updated = prev.map(e =>
          e.id === id ? { ...e, ...updatedEmployee } : e
        );

        const localEmployees = getLocalEmployees();
        if (localEmployees.some(e => e.id === id)) {
          const updatedLocals = localEmployees.map(e =>
            e.id === id ? { ...e, ...updatedEmployee } : e
          );
          saveLocalEmployees(updatedLocals);
        }

        return updated;
      });

      appendActivityLog({
        action: 'Edited employee',
        subject: summarizeEmployeeUpdate(existingEmployee, updatedEmployee),
        by: getActorName(),
        type: 'info',
      });
    } catch (err) {
      console.error('Failed to update employee', err);
    }
  };

  const deleteEmployee = async (id: number) => {
    try {
      const deletedEmployee = employees.find(e => e.id === id);
      const response = await fetch(`${DUMMY_USERS_API}/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      // Remove from local state and localStorage
      setEmployees(prev => {
        const updated = prev.filter(e => e.id !== id);
        const localEmps = getLocalEmployees().filter(e => e.id !== id);
        saveLocalEmployees(localEmps);
        const updates = getEmployeeUpdates();
        delete updates[String(id)];
        saveEmployeeUpdates(updates);
        return updated;
      });

      appendActivityLog({
        action: 'Deleted employee',
        subject: deletedEmployee?.employee_name ?? `Employee #${id}`,
        by: getActorName(),
        type: 'danger',
      });
    } catch {
      // Fallback: delete locally
      setEmployees(prev => {
        const deletedEmployee = prev.find(e => e.id === id);
        const updated = prev.filter(e => e.id !== id);
        const localEmps = getLocalEmployees().filter(e => e.id !== id);
        saveLocalEmployees(localEmps);
        const updates = getEmployeeUpdates();
        delete updates[String(id)];
        saveEmployeeUpdates(updates);

        appendActivityLog({
          action: 'Deleted employee',
          subject: deletedEmployee?.employee_name ?? `Employee #${id}`,
          by: getActorName(),
          type: 'danger',
        });

        return updated;
      });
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

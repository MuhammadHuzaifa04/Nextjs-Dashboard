'use client';

import AdminShell from '../../../components/AdminShell';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSessionUser } from '@/lib/auth';
import { useEmployees } from '../../../lib/useEmployees';
import { Employee } from '../../../lib/employeeData';

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams();
  const employeeId = Number(params.id);
  const [form, setForm] = useState<Partial<Employee> | null>(null);
  const sessionUser = typeof window !== 'undefined' ? getSessionUser() : null;
  const { employees, updateEmployee } = useEmployees();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!sessionUser) {
      router.replace('/login');
    }
  }, [router, sessionUser]);

  const employee = employees.find(e => e.id === employeeId);
  const effectiveForm = form ?? employee ?? null;

  if (typeof window !== 'undefined' && !sessionUser) {
    return (
      <div className="app">
        <div className="auth-wrap">
          <div style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>
            Checking auth...
          </div>
        </div>
      </div>
    );
  }

  if (!effectiveForm) {
    return (
      <AdminShell
        title="Edit employee"
        subtitle="Loading..."
        actions={
          <button
            className="btn-ghost"
            onClick={() => router.push('/employees')}
          >
            Cancel
          </button>
        }
      >
        <div>Loading employee data...</div>
      </AdminShell>
    );
  }

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...(prev ?? effectiveForm), [field]: value }));
  };

  const validate = () => {
    if (
      !effectiveForm.employee_name?.trim() ||
      !effectiveForm.employee_age?.trim() ||
      !effectiveForm.employee_salary?.trim()
    ) {
      alert('Please fill required fields (name, age, salary).');
      return false;
    }
    if (
      Number(effectiveForm.employee_age) <= 0 ||
      Number(effectiveForm.employee_salary) <= 0
    ) {
      alert('Age and salary must be positive numbers.');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate() || !effectiveForm) return;

    await updateEmployee(employeeId, effectiveForm);
    router.push('/employees');
  };

  const [firstName, ...lastNameParts] = effectiveForm.employee_name?.split(
    ' '
  ) || ['', ''];
  const lastName = lastNameParts.join(' ');

  return (
    <AdminShell
      title="Edit employee"
      subtitle="Update employee details"
      actions={
        <button className="btn-ghost" onClick={() => router.push('/employees')}>
          Cancel
        </button>
      }
    >
      <div style={{ maxWidth: 640 }}>
        <div className="card">
          <div className="card-title">Personal information</div>
          <div className="card-sub">Basic employee details</div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">First name</label>
              <input
                className="form-input"
                value={firstName}
                onChange={e => {
                  const newLastName =
                    form.employee_name?.split(' ').slice(1).join(' ') || '';
                  handleChange(
                    'employee_name',
                    e.target.value + (newLastName ? ' ' + newLastName : '')
                  );
                }}
                placeholder="Jane"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last name</label>
              <input
                className="form-input"
                value={lastName}
                onChange={e => {
                  const newFirstName = firstName;
                  handleChange(
                    'employee_name',
                    newFirstName + (e.target.value ? ' ' + e.target.value : '')
                  );
                }}
                placeholder="Cooper"
              />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Age</label>
              <input
                className="form-input"
                type="number"
                value={effectiveForm.employee_age}
                onChange={e => handleChange('employee_age', e.target.value)}
                placeholder="28"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={effectiveForm.employee_email || ''}
                onChange={e => handleChange('employee_email', e.target.value)}
                placeholder="jane@company.com"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="form-input"
              value={effectiveForm.employee_phone || ''}
              onChange={e => handleChange('employee_phone', e.target.value)}
              placeholder="(555) 555-5555"
            />
          </div>
        </div>

        <div className="card">
          <div className="card-title">Role & compensation</div>
          <div className="card-sub">Job details and salary</div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Role</label>
              <input
                className="form-input"
                value={effectiveForm.employee_role || ''}
                onChange={e => handleChange('employee_role', e.target.value)}
                placeholder="Product manager"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                className="form-input"
                value={effectiveForm.employee_department || ''}
                onChange={e =>
                  handleChange('employee_department', e.target.value)
                }
                placeholder="Engineering"
              />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Salary</label>
              <input
                className="form-input"
                type="number"
                value={effectiveForm.employee_salary}
                onChange={e => handleChange('employee_salary', e.target.value)}
                placeholder="$5,000"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-input"
                value={effectiveForm.status || 'Active'}
                onChange={e => handleChange('status', e.target.value)}
              >
                <option>Active</option>
                <option>On leave</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Start date</label>
            <input
              className="form-input"
              type="date"
              value={effectiveForm.employee_start_date || ''}
              onChange={e =>
                handleChange('employee_start_date', e.target.value)
              }
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn-primary"
            style={{ flex: 1, padding: 10, fontSize: 13 }}
            onClick={handleSave}
          >
            Save changes
          </button>
          <button
            className="btn-ghost"
            style={{ padding: '10px 20px' }}
            onClick={() => router.push('/employees')}
          >
            Cancel
          </button>
        </div>
      </div>
    </AdminShell>
  );
}

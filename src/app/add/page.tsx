'use client';

import AdminShell from '../../components/AdminShell';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSessionUser } from '@/lib/auth';
import { useEmployees } from '../../lib/useEmployees';

const emptyForm = {
  firstName: '',
  lastName: '',
  age: '',
  email: '',
  phone: '',
  role: '',
  department: '',
  salary: '',
  status: 'Active',
  startDate: '',
  systemRole: 'Viewer',
};

export default function AddEmployeePage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const sessionUser = typeof window !== 'undefined' ? getSessionUser() : null;
  const { addEmployee } = useEmployees();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!sessionUser) {
      router.replace('/login');
    }
  }, [router, sessionUser]);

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

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.age.trim() ||
      !form.salary.trim()
    ) {
      alert('Please fill required fields (name, age, salary).');
      return false;
    }
    if (Number(form.age) <= 0 || Number(form.salary) <= 0) {
      alert('Age and salary must be positive numbers.');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const newEmployee = {
      employee_name: `${form.firstName.trim()} ${form.lastName.trim()}`,
      employee_age: form.age,
      employee_salary: form.salary,
      employee_email: form.email || '',
      employee_phone: form.phone || '',
      employee_role: form.role || '',
      employee_department: form.department || '',
      employee_start_date: form.startDate || '',
      status: form.status as 'Active' | 'On leave' | 'Inactive',
    };

    await addEmployee(newEmployee);
    router.push('/employees');
  };

  const handleReset = () => setForm(emptyForm);

  return (
    <AdminShell
      title="Add employee"
      subtitle="Fill in the details below"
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
                value={form.firstName}
                onChange={e => handleChange('firstName', e.target.value)}
                placeholder="Jane"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last name</label>
              <input
                className="form-input"
                value={form.lastName}
                onChange={e => handleChange('lastName', e.target.value)}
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
                value={form.age}
                onChange={e => handleChange('age', e.target.value)}
                placeholder="28"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
                placeholder="jane@company.com"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="form-input"
              value={form.phone}
              onChange={e => handleChange('phone', e.target.value)}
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
                value={form.role}
                onChange={e => handleChange('role', e.target.value)}
                placeholder="Product manager"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                className="form-input"
                value={form.department}
                onChange={e => handleChange('department', e.target.value)}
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
                value={form.salary}
                onChange={e => handleChange('salary', e.target.value)}
                placeholder="$5,000"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-input"
                value={form.status}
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
              value={form.startDate}
              onChange={e => handleChange('startDate', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-title">Access & permissions</div>
          <div className="card-sub">System role for this employee</div>
          <div className="form-group">
            <label className="form-label">System role</label>
            <select
              className="form-input"
              value={form.systemRole}
              onChange={e => handleChange('systemRole', e.target.value)}
            >
              <option>Viewer</option>
              <option>Admin</option>
              <option>Manager</option>
            </select>
          </div>
          <div
            style={{
              padding: 10,
              background: '#EEEDFE',
              borderRadius: 'var(--border-radius-md)',
              fontSize: 11,
              color: '#3C3489',
            }}
          >
            Assign role-based access based on team policies.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn-primary"
            style={{ flex: 1, padding: 10, fontSize: 13 }}
            onClick={handleSave}
          >
            Save employee
          </button>
          <button
            className="btn-ghost"
            style={{ padding: '10px 20px' }}
            onClick={handleReset}
          >
            Reset form
          </button>
        </div>
      </div>
    </AdminShell>
  );
}

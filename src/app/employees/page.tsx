'use client';

import AdminShell from '../../components/AdminShell';
import { getSessionUser, clearSession } from '@/lib/auth';
import { useEmployees } from '../../lib/useEmployees';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { appendActivityLog } from '@/lib/activity';

function statusBadge(status: 'Active' | 'On leave' | 'Inactive') {
  if (status === 'Active')
    return <span className="badge badge-green">Active</span>;
  if (status === 'On leave')
    return <span className="badge badge-amber">On leave</span>;
  return <span className="badge badge-red">Inactive</span>;
}

function getSalaryRange(salary: string) {
  const num = parseInt(salary);
  if (num < 5000) return 'Under $5k';
  if (num <= 10000) return '$5k–$10k';
  return 'Over $10k';
}

export default function EmployeesPage() {
  const router = useRouter();
  const sessionUser = typeof window !== 'undefined' ? getSessionUser() : null;
  const { employees, loading, error, deleteEmployee } = useEmployees();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [salaryFilter, setSalaryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'Name' | 'Salary' | 'Age'>('Name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [mounted, setMounted] = useState(false);
  const pageSize = 8;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedUser = getSessionUser();
    if (!savedUser) {
      router.replace('/login');
    }
    setMounted(true);
  }, [router]);

  const filtered = useMemo(() => {
    return employees
      .filter(e => e.employee_name.toLowerCase().includes(search.toLowerCase()))
      .filter(e => statusFilter === 'All' || e.status === statusFilter)
      .filter(
        e =>
          salaryFilter === 'All' ||
          getSalaryRange(e.employee_salary) === salaryFilter
      );
  }, [employees, search, statusFilter, salaryFilter]);

  const sorted = useMemo(() => {
    const candidate = [...filtered].sort((a, b) => {
      if (sortBy === 'Name') {
        return a.employee_name.localeCompare(b.employee_name);
      }
      if (sortBy === 'Salary') {
        return parseInt(a.employee_salary) - parseInt(b.employee_salary);
      }
      return parseInt(a.employee_age) - parseInt(b.employee_age);
    });
    return sortDir === 'asc' ? candidate : candidate.reverse();
  }, [filtered, sortBy, sortDir]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageData = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = (id: number) => {
    deleteEmployee(id);
  };

  const activeUserName = sessionUser
    ? `${sessionUser.firstName} ${sessionUser.lastName}`
    : 'Unknown';

  if (!mounted)
    return (
      <AdminShell title="Employees" subtitle="Loading...">
        <div>Loading employees...</div>
      </AdminShell>
    );
  if (loading)
    return (
      <AdminShell title="Employees" subtitle="Loading...">
        <div>Loading employees...</div>
      </AdminShell>
    );
  if (error)
    return (
      <AdminShell title="Employees" subtitle="Error">
        <div>Error: {error}</div>
      </AdminShell>
    );

  return (
    <AdminShell
      title="Employees"
      subtitle={`${employees.length} total records`}
      actions={
        <>
          <span
            style={{
              alignSelf: 'center',
              color: 'var(--color-text-secondary)',
              fontSize: 12,
            }}
          >
            Signed in as {activeUserName}
          </span>
          <button
            className="btn-ghost"
            style={{ fontSize: 11 }}
            onClick={() => {
              appendActivityLog({
                action: 'Exported CSV',
                subject: `Exported ${employees.length} employees to CSV`,
                by: activeUserName,
                type: 'neutral',
              });
              const csv = [
                'Name,Age,Salary,Status',
                ...employees.map(
                  e =>
                    `${e.employee_name},${e.employee_age},${e.employee_salary},${e.status}`
                ),
              ].join('\n');
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'employees.csv';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export CSV
          </button>
          <a
            href="/add"
            className="btn-primary"
            style={{ fontSize: 11, textDecoration: 'none' }}
          >
            + Add employee
          </a>
          <button
            className="btn-ghost"
            style={{ fontSize: 11 }}
            onClick={() => {
              appendActivityLog({
                action: 'Signed out',
                subject: `${activeUserName} signed out`,
                by: activeUserName,
                type: 'auth',
              });
              clearSession();
              router.push('/login');
            }}
          >
            Sign out
          </button>
        </>
      }
    >
      <div
        className="stat-grid"
        style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}
      >
        <div className="stat">
          <div className="stat-label">Total employees</div>
          <div className="stat-val">{employees.length}</div>
          <div className="stat-sub up">+12 this month</div>
        </div>
        <div className="stat">
          <div className="stat-label">Active</div>
          <div className="stat-val">
            {employees.filter(e => e.status === 'Active').length}
          </div>
          <div className="stat-sub">
            {Math.round(
              (employees.filter(e => e.status === 'Active').length /
                Math.max(1, employees.length)) *
                100
            )}
            % of total
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">On leave / Inactive</div>
          <div className="stat-val">
            {employees.filter(e => e.status !== 'Active').length}
          </div>
          <div className="stat-sub">
            {Math.round(
              (employees.filter(e => e.status !== 'Active').length /
                Math.max(1, employees.length)) *
                100
            )}
            % of total
          </div>
        </div>
      </div>

      <div className="filters">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name..."
          style={{ flex: 1, minWidth: 140 }}
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="On leave">On leave</option>
          <option value="Inactive">Inactive</option>
        </select>
        <select
          value={salaryFilter}
          onChange={e => setSalaryFilter(e.target.value)}
        >
          <option value="All">All salaries</option>
          <option value="Under $5k">Under $5k</option>
          <option value="$5k–$10k">$5k–$10k</option>
          <option value="Over $10k">Over $10k</option>
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as 'Name' | 'Salary' | 'Age')}
        >
          <option value="Name">Sort: Name A–Z</option>
          <option value="Salary">Salary high–low</option>
          <option value="Age">Age low–high</option>
        </select>
        <button
          className="btn-ghost"
          style={{ fontSize: 11 }}
          onClick={() => setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'))}
        >
          {sortDir === 'asc' ? 'Ascending' : 'Descending'}
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th style={{ width: 36 }}></th>
            <th>Name</th>
            <th style={{ width: 50 }}>Age</th>
            <th>Salary</th>
            <th>Status</th>
            <th style={{ width: 80, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pageData.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                style={{
                  textAlign: 'center',
                  padding: 12,
                  color: 'var(--color-text-secondary)',
                }}
              >
                No employees match the current filters.
              </td>
            </tr>
          ) : (
            pageData.map((e, i) => {
              const bgC = ['#EEEDFE', '#E1F5EE', '#FAECE7', '#E6F1FB'][
                (page - 1) * pageSize + (i % 4)
              ];
              const tC = ['#3C3489', '#085041', '#712B13', '#0C447C'][
                (page - 1) * pageSize + (i % 4)
              ];
              const initials = e.employee_name
                .split(' ')
                .map(w => w[0])
                .join('')
                .slice(0, 2);
              return (
                <tr key={e.id}>
                  <td>
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: bgC,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 9,
                        fontWeight: 500,
                        color: tC,
                      }}
                    >
                      {initials}
                    </div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{e.employee_name}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>
                    {e.employee_age}
                  </td>
                  <td>${parseInt(e.employee_salary).toLocaleString()}</td>
                  <td>{statusBadge(e.status || 'Active')}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        color: '#534AB7',
                        cursor: 'pointer',
                        marginRight: 8,
                        fontSize: 11,
                      }}
                      onClick={() => router.push(`/edit/${e.id}`)}
                    >
                      Edit
                    </span>
                    <span
                      style={{
                        color: 'var(--color-text-danger)',
                        cursor: 'pointer',
                        fontSize: 11,
                      }}
                      onClick={() => handleDelete(e.id)}
                    >
                      Delete
                    </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <div className="pager">
        <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
          Showing {Math.min((page - 1) * pageSize + 1, sorted.length)}-
          {Math.min(page * pageSize, sorted.length)} of {sorted.length}
        </span>
        <div className="pager-btns">
          <button
            className="pager-btn"
            disabled={page === 1}
            onClick={() => setPage(prev => Math.max(1, prev - 1))}
          >
            Prev
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              className={`pager-btn ${p === page ? 'active' : ''}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
          <button
            className="pager-btn"
            disabled={page === pages}
            onClick={() => setPage(prev => Math.min(pages, prev + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </AdminShell>
  );
}

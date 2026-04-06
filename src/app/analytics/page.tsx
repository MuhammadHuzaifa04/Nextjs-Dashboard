'use client';

import { useMemo, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import { useEmployees } from '../../lib/useEmployees';
import { useActivityLogs } from '@/lib/activity';

type RangeKey = '6m' | '12m' | 'year';

function currency(value: number) {
  return `$${Math.round(value).toLocaleString()}`;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function monthLabel(date: Date) {
  return date.toLocaleDateString(undefined, { month: 'short' });
}

function monthsBack(count: number) {
  const months: Date[] = [];
  const current = new Date();
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    months.push(
      new Date(current.getFullYear(), current.getMonth() - offset, 1)
    );
  }
  return months;
}

export default function AnalyticsPage() {
  const { employees, loading } = useEmployees();
  const { logs } = useActivityLogs();
  const [range, setRange] = useState<RangeKey>('6m');

  const activeMonths = useMemo(() => {
    const count = range === '6m' ? 6 : range === '12m' ? 12 : 12;
    return monthsBack(count);
  }, [range]);

  const monthlyAddCounts = useMemo(() => {
    const entries = new Map(
      activeMonths.map(date => [monthKey(date), 0] as const)
    );
    for (const log of logs) {
      if (log.action !== 'Added employee') continue;
      const key = monthKey(new Date(log.timestamp));
      if (entries.has(key)) {
        entries.set(key, (entries.get(key) ?? 0) + 1);
      }
    }
    return activeMonths.map(date => entries.get(monthKey(date)) ?? 0);
  }, [activeMonths, logs]);

  const totalPayroll = useMemo(() => {
    return employees.reduce(
      (sum, employee) => sum + Number(employee.employee_salary || 0),
      0
    );
  }, [employees]);

  const averageSalary =
    employees.length > 0 ? totalPayroll / employees.length : 0;

  const highestPaid = useMemo(() => {
    if (employees.length === 0) return null;
    return [...employees].sort(
      (a, b) => Number(b.employee_salary) - Number(a.employee_salary)
    )[0];
  }, [employees]);

  const activeEmployees = employees.filter(
    employee => employee.status === 'Active'
  ).length;

  const salaryBands = useMemo(() => {
    const bands = [
      { label: 'Under $5k', count: 0, color: '#AFA9EC' },
      { label: '$5k–$10k', count: 0, color: '#534AB7' },
      { label: 'Over $10k', count: 0, color: '#3C3489' },
    ];

    for (const employee of employees) {
      const salary = Number(employee.employee_salary || 0);
      if (salary < 5000) bands[0].count += 1;
      else if (salary <= 10000) bands[1].count += 1;
      else bands[2].count += 1;
    }

    return bands;
  }, [employees]);

  const departmentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const employee of employees) {
      const department =
        employee.employee_department || employee.employee_role || 'Unassigned';
      counts.set(department, (counts.get(department) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([label, count]) => ({
        label,
        count,
        percent: Math.round((count / Math.max(1, employees.length)) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [employees]);

  const actionsThisMonth = useMemo(() => {
    const current = new Date();
    return logs.filter(log => {
      const logDate = new Date(log.timestamp);
      return (
        logDate.getFullYear() === current.getFullYear() &&
        logDate.getMonth() === current.getMonth()
      );
    }).length;
  }, [logs]);

  const maxGrowth = Math.max(1, ...monthlyAddCounts);

  return (
    <AdminShell
      title="Analytics"
      subtitle="Salary & headcount insights"
      actions={
        <select
          value={range}
          onChange={e => setRange(e.target.value as RangeKey)}
          style={{
            fontSize: 12,
            padding: '5px 10px',
            borderRadius: 'var(--border-radius-md)',
            border: '0.5px solid var(--color-border-secondary)',
            background: 'var(--color-background-secondary)',
            color: 'var(--color-text-primary)',
          }}
        >
          <option value="6m">Last 6 months</option>
          <option value="12m">Last 12 months</option>
          <option value="year">This year</option>
        </select>
      }
    >
      {loading ? (
        <div className="card">Loading employee analytics...</div>
      ) : null}
      <div className="stat-grid">
        <div className="stat">
          <div className="stat-label">Total payroll</div>
          <div className="stat-val">{currency(totalPayroll)}</div>
          <div className="stat-sub up">Based on live employee data</div>
        </div>
        <div className="stat">
          <div className="stat-label">Avg. salary</div>
          <div className="stat-val">{currency(averageSalary)}</div>
          <div className="stat-sub">Across {employees.length} employees</div>
        </div>
        <div className="stat">
          <div className="stat-label">Highest paid</div>
          <div className="stat-val">
            {highestPaid ? currency(Number(highestPaid.employee_salary)) : '$0'}
          </div>
          <div className="stat-sub">
            {highestPaid?.employee_name ?? 'No employees'}
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Added this month</div>
          <div className="stat-val">{actionsThisMonth}</div>
          <div className="stat-sub up">From activity log entries</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="card">
          <div className="card-title">Salary band distribution</div>
          <div className="card-sub">Based on current employee salaries</div>
          {salaryBands.map(band => {
            const percent = Math.round(
              (band.count / Math.max(1, employees.length)) * 100
            );
            return (
              <div key={band.label} className="bar-row">
                <span className="bar-label">{band.label}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${percent}%`, background: band.color }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 11,
                    color: 'var(--color-text-secondary)',
                    width: 32,
                  }}
                >
                  {percent}%
                </span>
              </div>
            );
          })}
        </div>
        <div className="card">
          <div className="card-title">Headcount by department</div>
          <div className="card-sub">Derived from employee profile data</div>
          <div style={{ display: 'grid', gap: 8 }}>
            {departmentCounts.length > 0 ? (
              departmentCounts.map((item, index) => {
                const palette = ['#534AB7', '#7F77DD', '#EAF3DE', '#E6F1FB'];
                return (
                  <div key={item.label} className="bar-row">
                    <span className="bar-label">{item.label}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${item.percent}%`,
                          background: palette[index % palette.length],
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        color: 'var(--color-text-secondary)',
                        width: 32,
                      }}
                    >
                      {item.percent}%
                    </span>
                  </div>
                );
              })
            ) : (
              <div
                style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}
              >
                No department data yet.
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-title">Monthly headcount growth</div>
        <div className="card-sub">Derived from real add-employee activity</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 8,
            height: 80,
            marginTop: 8,
          }}
        >
          {activeMonths.map((date, i) => {
            const h = Math.round((monthlyAddCounts[i] / maxGrowth) * 70);
            return (
              <div
                key={monthKey(date)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                  gap: 4,
                }}
              >
                <span
                  style={{ fontSize: 10, color: 'var(--color-text-secondary)' }}
                >
                  {monthlyAddCounts[i]}
                </span>
                <div
                  style={{
                    width: '100%',
                    height: `${h}px`,
                    background:
                      i === activeMonths.length - 1 ? '#534AB7' : '#EEEDFE',
                    borderRadius: '3px 3px 0 0',
                  }}
                />
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          {activeMonths.map(date => (
            <span
              key={monthKey(date)}
              style={{
                flex: 1,
                textAlign: 'center',
                fontSize: 10,
                color: 'var(--color-text-secondary)',
              }}
            >
              {monthLabel(date)}
            </span>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

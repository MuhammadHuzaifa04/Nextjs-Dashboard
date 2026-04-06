'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { key: 'employees', label: 'Employees', href: '/employees', icon: 'user' },
  {
    key: 'analytics',
    label: 'Analytics',
    href: '/analytics',
    icon: 'analytics',
  },
  { key: 'add', label: 'Add employee', href: '/add', icon: 'add' },
  { key: 'logs', label: 'Logs', href: '/logs', icon: 'logs' },
];

function iconFor(name: string) {
  switch (name) {
    case 'user':
      return (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="5" r="3" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M2 12c0-2.2 2.2-4 5-4s5 1.8 5 4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'analytics':
      return (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <polyline
            points="1,10 4,6 7,8 10,3 13,5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
    case 'add':
      return (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <rect
            x="1"
            y="1"
            width="12"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M4 7h6M7 4v6"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'logs':
      return (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <rect
            x="1"
            y="2"
            width="12"
            height="10"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M4 5h6M4 8h4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

export default function SideNav() {
  const pathname = usePathname();

  return (
    <div className="sidebar">
      <div className="logo">
        <div className="logo-icon">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="1" y="3" width="12" height="2" rx="1" fill="white" />
            <rect x="1" y="6.5" width="8" height="2" rx="1" fill="white" />
            <rect x="1" y="10" width="10" height="2" rx="1" fill="white" />
          </svg>
        </div>
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: 'var(--color-text-primary)',
          }}
        >
          AdminPanel
        </span>
      </div>
      <div className="sidelinks">
        {links.map(link => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.key}
              href={link.href}
              className={`slink ${active ? 'active' : ''}`}
            >
              {iconFor(link.icon)}
              {link.label}
            </Link>
          );
        })}
      </div>
      <div className="sidebottom">
        <div className="avatar">AD</div>
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 500,
              color: 'var(--color-text-primary)',
            }}
          >
            Admin User
          </div>
          <div style={{ fontSize: 10, color: 'var(--color-text-secondary)' }}>
            Super Admin
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
    { key: "login", label: "Login", href: "/login" },
    { key: "register", label: "Register", href: "/register" },
    { key: "employees", label: "Employees", href: "/employees" },
    { key: "analytics", label: "Analytics", href: "/analytics" },
    { key: "add", label: "Add employee", href: "/add" },
    { key: "logs", label: "Logs", href: "/logs" },
];

export default function AdminNavbar() {
    const pathname = usePathname();

    return (
        <div className="nav-tabs">
            {tabs.map((tab) => {
                const active = pathname === tab.href;
                return (
                    <Link
                        key={tab.key}
                        href={tab.href}
                        className={`tab ${active ? "active" : ""}`}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </div>
    );
}

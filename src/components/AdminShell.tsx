"use client";

import SideNav from "./SideNav";
import AdminNavbar from "./AdminNavbar";
import { useTheme } from "./ThemeProvider";

type AdminShellProps = {
    title: string;
    subtitle: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
};

export default function AdminShell({ title, subtitle, actions, children }: AdminShellProps) {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="app">
            <AdminNavbar />
            <div className="shell">
                <SideNav />
                <div className="main">
                    <div className="topbar">
                        <div>
                            <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>{title}</div>
                            <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{subtitle}</div>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <button
                                onClick={toggleTheme}
                                style={{
                                    padding: "6px 10px",
                                    borderRadius: "var(--border-radius-md)",
                                    border: "0.5px solid var(--color-border-secondary)",
                                    background: "var(--color-background-secondary)",
                                    color: "var(--color-text-primary)",
                                    cursor: "pointer",
                                    fontSize: 12,
                                }}
                            >
                                {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                            </button>
                            {actions}
                        </div>
                    </div>
                    <div className="content">{children}</div>
                </div>
            </div>
        </div>
    );
}

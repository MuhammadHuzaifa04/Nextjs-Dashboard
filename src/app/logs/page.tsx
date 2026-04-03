"use client";

import AdminShell from "../../components/AdminShell";
import { logs } from "../../lib/employeeData";

const dotColors = { danger: "#E24B4A", success: "#639922", info: "#378ADD", neutral: "#888780" };
const badgeMap: Record<string, [string, string]> = {
    danger: ["badge-red", "Deleted"],
    success: ["badge-green", "Added"],
    info: ["badge-blue", "Edited"],
    neutral: ["badge", "Exported"],
};

export default function LogsPage() {
    return (
        <AdminShell
            title="Activity logs"
            subtitle="All admin actions tracked here"
            actions={
                <>
                    <select style={{ fontSize: 12, padding: "5px 10px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }}>
                        <option>All actions</option>
                        <option>Added</option>
                        <option>Edited</option>
                        <option>Deleted</option>
                        <option>Exported</option>
                    </select>
                    <button className="btn-ghost" style={{ fontSize: 11 }}>Clear logs</button>
                </>
            }
        >
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(4,minmax(0,1fr))", marginBottom: 16 }}>
                <div className="stat"><div className="stat-label">Actions today</div><div className="stat-val">42</div><div className="stat-sub up">+7%</div></div>
                <div className="stat"><div className="stat-label">Exports</div><div className="stat-val">11</div><div className="stat-sub">2 in last hour</div></div>
                <div className="stat"><div className="stat-label">Adds</div><div className="stat-val">18</div><div className="stat-sub">+3 vs yesterday</div></div>
                <div className="stat"><div className="stat-label">Edits</div><div className="stat-val">9</div><div className="stat-sub">1 pending review</div></div>
            </div>
            <div className="card">
                {logs.map((log, i) => {
                    const [cls, label] = badgeMap[log.type];
                    return (
                        <div key={i} className="log-row">
                            <div className="log-dot" style={{ background: dotColors[log.type] }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                                    <span className={`badge ${cls}`} style={{ fontSize: 10 }}>{label}</span>
                                    <span style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-primary)" }}>{log.action}</span>
                                </div>
                                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{log.subject}</div>
                            </div>
                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                                <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{log.time}</div>
                                <div style={{ fontSize: 10, color: "var(--color-text-secondary)", marginTop: 2 }}>by {log.by}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </AdminShell>
    );
}

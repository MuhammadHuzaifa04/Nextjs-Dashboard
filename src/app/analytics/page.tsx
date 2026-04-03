"use client";

import AdminShell from "../../components/AdminShell";

export default function AnalyticsPage() {
    const months = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
    const counts = [8, 11, 7, 14, 10, 12];
    const max = Math.max(...counts);

    return (
        <AdminShell
            title="Analytics"
            subtitle="Salary & headcount insights"
            actions={
                <select style={{ fontSize: 12, padding: "5px 10px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }}>
                    <option>Last 6 months</option>
                    <option>Last 12 months</option>
                    <option>This year</option>
                </select>
            }
        >
            <div className="stat-grid">
                <div className="stat"><div className="stat-label">Total payroll</div><div className="stat-val">$1.45M</div><div className="stat-sub up">+8.2% YoY</div></div>
                <div className="stat"><div className="stat-label">Avg. salary</div><div className="stat-val">$5,840</div><div className="stat-sub">per month</div></div>
                <div className="stat"><div className="stat-label">Highest paid</div><div className="stat-val">$18,000</div><div className="stat-sub">Tiger Nixon</div></div>
                <div className="stat"><div className="stat-label">New hires (mo)</div><div className="stat-val">12</div><div className="stat-sub up">+4 vs last month</div></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div className="card">
                    <div className="card-title">Salary band distribution</div>
                    <div className="card-sub">By tenure</div>
                    <div className="bar-row"><span className="bar-label">Under $3k</span><div className="bar-track"><div className="bar-fill" style={{ width: "18%", background: "#AFA9EC" }} /></div><span style={{ fontSize: 11, color: "var(--color-text-secondary)", width: 32 }}>18%</span></div>
                    <div className="bar-row"><span className="bar-label">$3k–$6k</span><div className="bar-track"><div className="bar-fill" style={{ width: "42%", background: "#534AB7" }} /></div><span style={{ fontSize: 11, color: "var(--color-text-secondary)", width: 32 }}>42%</span></div>
                    <div className="bar-row"><span className="bar-label">$6k–$10k</span><div className="bar-track"><div className="bar-fill" style={{ width: "28%", background: "#7F77DD" }} /></div><span style={{ fontSize: 11, color: "var(--color-text-secondary)", width: 32 }}>28%</span></div>
                    <div className="bar-row"><span className="bar-label">Over $10k</span><div className="bar-track"><div className="bar-fill" style={{ width: "12%", background: "#3C3489" }} /></div><span style={{ fontSize: 11, color: "var(--color-text-secondary)", width: 32 }}>12%</span></div>
                </div>
                <div className="card">
                    <div className="card-title">Headcount by department</div>
                    <div className="card-sub">Core team and contractors</div>
                    <div style={{ display: "grid", gap: 8 }}>
                        {[
                            { label: "Engineering", value: "38%", color: "#534AB7" },
                            { label: "Sales", value: "24%", color: "#7F77DD" },
                            { label: "HR", value: "16%", color: "#EAF3DE" },
                            { label: "Ops", value: "22%", color: "#E6F1FB" },
                        ].map((item) => (
                            <div key={item.label} className="bar-row">
                                <span className="bar-label">{item.label}</span>
                                <div className="bar-track"><div className="bar-fill" style={{ width: item.value, background: item.color }} /></div>
                                <span style={{ fontSize: 11, color: "var(--color-text-secondary)", width: 32 }}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="card" style={{ marginTop: 14 }}>
                <div className="card-title">Monthly headcount growth</div>
                <div className="card-sub">Employees added per month</div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80, marginTop: 8 }}>
                    {months.map((m, i) => {
                        const h = Math.round((counts[i] / max) * 70);
                        return (
                            <div key={m} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, gap: 4 }}>
                                <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{counts[i]}</span>
                                <div style={{ width: "100%", height: `${h}px`, background: i === months.length - 1 ? "#534AB7" : "#EEEDFE", borderRadius: "3px 3px 0 0" }} />
                            </div>
                        );
                    })}
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    {months.map((m) => (
                        <span key={m} style={{ flex: 1, textAlign: "center", fontSize: 10, color: "var(--color-text-secondary)" }}>{m}</span>
                    ))}
                </div>
            </div>
        </AdminShell>
    );
}

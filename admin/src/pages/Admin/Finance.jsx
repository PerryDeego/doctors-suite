import React, { useContext, useEffect, useMemo } from "react";
import { AdminContext } from "../../context/AdminContext";

const money = (n) => `$${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const BarChart = ({ data, valueKey, labelKey = "month", color = "bg-blue-500", prefix = "$" }) => {
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  return (
    <div className="space-y-3">
      {data.map((d) => {
        const v = Number(d[valueKey] || 0);
        const pct = Math.max(2, (v / max) * 100);
        return (
          <div key={d[labelKey]} className="grid grid-cols-[72px_1fr_90px] items-center gap-3 text-sm">
            <span className="text-slate-500">{d[labelKey]}</span>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div className={`${color} h-2.5 rounded-full`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-slate-700 text-right font-medium">{prefix}{v.toLocaleString()}</span>
          </div>
        );
      })}
    </div>
  );
};

const Donut = ({ items }) => {
  const total = items.reduce((s, i) => s + Number(i.value || 0), 0) || 1;
  let acc = 0;
  const stops = items.map((i) => {
    const start = (acc / total) * 360;
    acc += Number(i.value || 0);
    const end = (acc / total) * 360;
    return `${i.color} ${start}deg ${end}deg`;
  });
  return (
    <div className="flex items-center gap-5">
      <div className="relative w-36 h-36 rounded-full shrink-0" style={{ background: `conic-gradient(${stops.join(",")})` }}>
        <div className="absolute inset-5 bg-white rounded-full flex items-center justify-center text-center">
          <div>
            <p className="text-xs text-slate-500">Total</p>
            <p className="text-sm font-semibold text-slate-900">{items.reduce((s,i)=>s+Number(i.value||0),0)}</p>
          </div>
        </div>
      </div>
      <div className="space-y-2 text-sm min-w-0">
        {items.map((i) => (
          <div key={i.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-full" style={{ background: i.color }} />{i.label}</span>
            <span className="font-medium text-slate-800">{i.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Stat = ({ label, value, sub, tone = "text-slate-900" }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
    <p className="text-sm text-slate-500">{label}</p>
    <p className={`text-2xl font-bold mt-2 ${tone}`}>{value}</p>
    {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
  </div>
);

const Finance = () => {
  const { dashData, getDashData, accessToken, portalRole, appointments } = useContext(AdminContext);
  useEffect(() => { if (accessToken) getDashData(); }, [accessToken, getDashData]);

  const finance = dashData?.finance || { totalBilled: 0, collected: 0, outstanding: 0, thisMonthCollected: 0, byMethod: {}, byStatus: {}, monthly: [] };
  const hr = dashData?.hr || { totalUsers: 0, activeUsers: 0, deactivatedUsers: 0, roleCounts: {}, recentUsers: [] };
  const topDoctors = dashData?.topDoctors || [];
  const recentTransactions = dashData?.recentTransactions || [];
  const statusCounts = dashData?.appointmentsByStatus || {};

  const methodData = useMemo(() => {
    const entries = Object.entries(finance.byMethod || {}).filter(([, v]) => Number(v) > 0);
    const total = entries.reduce((s, [, v]) => s + Number(v), 0) || 1;
    return entries.map(([k, v]) => ({ name: k.replaceAll("_", " "), value: Number(v), pct: (Number(v) / total) * 100 }));
  }, [finance.byMethod]);

  const statusDonut = useMemo(() => ([
    { label: "Scheduled", value: statusCounts.scheduled || 0, color: "#f59e0b" },
    { label: "Completed", value: statusCounts.completed || 0, color: "#10b981" },
    { label: "Cancelled", value: statusCounts.cancelled || 0, color: "#ef4444" },
    { label: "No show", value: statusCounts.no_show || 0, color: "#64748b" },
    { label: "In progress", value: (statusCounts.checked_in || 0) + (statusCounts.in_progress || 0), color: "#3b82f6" },
  ].filter(i => i.value > 0)), [statusCounts]);

  const roleBars = useMemo(() => Object.entries(hr.roleCounts || {}).map(([role, count]) => ({ role: role.replaceAll("_"," "), count: Number(count) })), [hr.roleCounts]);

  return (
    <div className="m-1 sm:m-2">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{portalRole === "hr" ? "HR & Finance overview" : "Finance & HR overview"}</h1>
          <p className="text-slate-500 text-sm mt-1">Financial summaries, payment details, and workforce/user insights.</p>
        </div>
        <div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-2">
          Based on {appointments.length || dashData?.appointments || 0} appointments
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Stat label="Total billed" value={money(finance.totalBilled)} sub="All appointment charges" />
        <Stat label="Collected" value={money(finance.collected)} sub="Payments marked paid" tone="text-green-700" />
        <Stat label="Outstanding" value={money(finance.outstanding)} sub="Pending/unpaid (not cancelled)" tone="text-amber-700" />
        <Stat label="Collected this month" value={money(finance.thisMonthCollected)} sub="Paid in current month" tone="text-blue-700" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Revenue trend (last 6 months)</h2>
              <p className="text-xs text-slate-500 mt-1">Collected vs billed amounts by month.</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" />Collected</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-400" />Billed</span>
            </div>
          </div>
          <div className="space-y-3">
            {(finance.monthly || []).map((m) => {
              const max = Math.max(1, ...(finance.monthly || []).map(x => Number(x.billed || 0)));
              return (
                <div key={m.month} className="grid grid-cols-[72px_1fr_150px] items-center gap-3 text-sm">
                  <span className="text-slate-500">{m.month}</span>
                  <div className="space-y-1">
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-2.5 bg-blue-400 rounded-full" style={{width:`${Math.max(2,(Number(m.billed||0)/max)*100)}%`}} /></div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-2.5 bg-green-500 rounded-full" style={{width:`${Math.max(2,(Number(m.collected||0)/max)*100)}%`}} /></div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-700 font-medium">{money(m.collected)}</p>
                    <p className="text-[11px] text-slate-400">of {money(m.billed)}</p>
                  </div>
                </div>
              );
            })}
            {(!finance.monthly || finance.monthly.length === 0) && <p className="text-sm text-slate-500">No financial data yet.</p>}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Appointment status mix</h2>
          <p className="text-xs text-slate-500 mb-4">Current operational distribution.</p>
          {statusDonut.length ? <Donut items={statusDonut} /> : <p className="text-sm text-slate-500">No appointment data yet.</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Payment methods</h2>
          <p className="text-xs text-slate-500 mb-4">Billed amount by method.</p>
          <div className="space-y-3">
            {methodData.length === 0 && <p className="text-sm text-slate-500">No payment data yet.</p>}
            {methodData.map((m) => (
              <div key={m.name}>
                <div className="flex justify-between text-sm mb-1"><span className="text-slate-600 capitalize">{m.name}</span><span className="font-medium text-slate-800">{money(m.value)}</span></div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-2 bg-primary rounded-full" style={{ width: `${Math.max(3, m.pct)}%` }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">HR / user summary</h2>
          <p className="text-xs text-slate-500 mb-4">Account and role distribution.</p>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-slate-50 rounded-lg p-3"><p className="text-[11px] text-slate-500">Users</p><p className="text-lg font-semibold text-slate-900">{hr.totalUsers}</p></div>
            <div className="bg-green-50 rounded-lg p-3"><p className="text-[11px] text-green-700">Active</p><p className="text-lg font-semibold text-green-800">{hr.activeUsers}</p></div>
            <div className="bg-red-50 rounded-lg p-3"><p className="text-[11px] text-red-700">Inactive</p><p className="text-lg font-semibold text-red-800">{hr.deactivatedUsers}</p></div>
          </div>
          <div className="space-y-2">
            {roleBars.length === 0 && <p className="text-sm text-slate-500">No role data yet.</p>}
            {roleBars.map((r) => {
              const max = Math.max(1, ...roleBars.map(x => x.count));
              return (
                <div key={r.role} className="grid grid-cols-[110px_1fr_28px] items-center gap-2 text-xs">
                  <span className="text-slate-600 capitalize truncate">{r.role}</span>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-2 bg-slate-700 rounded-full" style={{width:`${Math.max(4,(r.count/max)*100)}%`}} /></div>
                  <span className="text-slate-700 font-medium text-right">{r.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Top doctors by collections</h2>
          <p className="text-xs text-slate-500 mb-4">Collected (paid) amounts.</p>
          <div className="space-y-3">
            {topDoctors.length === 0 && <p className="text-sm text-slate-500">No doctor finance data yet.</p>}
            {topDoctors.map((d) => (
              <div key={d.doctorId} className="border border-slate-100 rounded-lg p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{d.name}</p>
                    <p className="text-xs text-slate-500 truncate">{d.speciality || "Doctor"} · {d.appointments} appts</p>
                  </div>
                  <p className="text-sm font-semibold text-green-700">{money(d.collected)}</p>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Billed {money(d.billed)} · Outstanding {money(d.outstanding)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm overflow-x-auto">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Recent transactions</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="py-2 pr-3 font-medium">Patient</th>
                <th className="py-2 pr-3 font-medium">Doctor</th>
                <th className="py-2 pr-3 font-medium">Method</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.length === 0 && <tr><td colSpan="5" className="py-4 text-slate-500">No transactions yet.</td></tr>}
              {recentTransactions.map((t) => (
                <tr key={t._id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-slate-800">{t.patientName}</p>
                    <p className="text-xs text-slate-500">{t.receiptNumber || t.transactionId || "No receipt"}</p>
                  </td>
                  <td className="py-3 pr-3 text-slate-600">{t.doctorName}</td>
                  <td className="py-3 pr-3 text-slate-600 capitalize">{String(t.paymentMethod || "unassigned").replaceAll("_"," ")}</td>
                  <td className="py-3 pr-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${t.paymentStatus==="paid" ? "bg-green-50 text-green-700" : t.paymentStatus==="pending" ? "bg-amber-50 text-amber-700" : t.paymentStatus==="failed" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}>{t.paymentStatus}</span>
                  </td>
                  <td className="py-3 text-right font-medium text-slate-800">{money(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm overflow-x-auto">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Recent users (HR)</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="py-2 pr-3 font-medium">Name</th>
                <th className="py-2 pr-3 font-medium">Role</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {(hr.recentUsers || []).length === 0 && <tr><td colSpan="4" className="py-4 text-slate-500">No users yet.</td></tr>}
              {(hr.recentUsers || []).map((u) => (
                <tr key={u._id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-slate-800">{u.name || "User"}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 pr-3 text-slate-600 capitalize">{String(u.role || "patient").replaceAll("_"," ")}</td>
                  <td className="py-3 pr-3"><span className={`text-xs px-2 py-1 rounded-full ${u.isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{u.isActive ? "Active" : "Inactive"}</span></td>
                  <td className="py-3 text-slate-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Finance;

import React, { useContext, useEffect, useMemo, useState } from "react";
import { AdminContext } from "../../context/AdminContext";

const FALLBACK_ROLES = [
  { key: "patient", name: "Patient", permissions: ["book_appointments", "view_own_records"] },
  { key: "receptionist", name: "Receptionist / Front Desk", permissions: ["view_patients", "manage_appointments", "manage_payments"] },
  { key: "nurse", name: "Nurse", permissions: ["view_patients", "view_appointments", "update_intake", "clinical_notes"] },
  { key: "staff_admin", name: "Staff Admin", permissions: ["manage_users", "manage_roles", "manage_doctors", "manage_appointments", "manage_payments", "view_reports", "manage_settings"] },
  { key: "full_admin", name: "Full Admin", permissions: ["full_admin"] },
];

const PERMISSION_OPTIONS = [
  { key: "full_admin", label: "Full admin control", desc: "All admin access" },
  { key: "manage_users", label: "Manage users", desc: "Create/edit users" },
  { key: "manage_roles", label: "Manage roles", desc: "Create/edit roles" },
  { key: "manage_doctors", label: "Manage doctors", desc: "Doctors & availability" },
  { key: "manage_appointments", label: "Manage appointments", desc: "Update/cancel visits" },
  { key: "manage_payments", label: "Manage payments", desc: "Payment/insurance" },
  { key: "view_patients", label: "View patients", desc: "Patient records" },
  { key: "view_appointments", label: "View appointments", desc: "Read-only visits" },
  { key: "view_reports", label: "View reports", desc: "Dashboard/finance" },
  { key: "manage_settings", label: "Manage settings", desc: "System settings" },
  { key: "clinical_notes", label: "Clinical notes", desc: "Notes/prescriptions" },
  { key: "update_intake", label: "Update intake", desc: "Triage/intake" },
  { key: "book_appointments", label: "Book appointments", desc: "Book for patients" },
  { key: "view_own_records", label: "View own records", desc: "Patient self access" },
];

const emptyForm = { name: "", email: "", phone: "", dob: "", gender: "Not Selected", role: "patient", isActive: true, address: { line1: "", line2: "", city: "", state: "", zipcode: "" } };
const emptyNewUser = { name: "", email: "", password: "", phone: "", dob: "", gender: "Not Selected", role: "patient", isActive: true, address: { line1: "", line2: "", city: "", state: "", zipcode: "" } };
const emptyRole = { name: "", key: "", description: "", permissions: [] };
const slugifyRole = (v) => String(v || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

const Patients = () => {
  const { patients, getPatients, setPatientStatus, updatePatient, addUser, appointments, accessToken, backendURL, roles, getRoles, addRole, updateRole, deleteRole } = useContext(AdminContext);
  const [tab, setTab] = useState("users");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState(emptyNewUser);
  const [newRole, setNewRole] = useState(emptyRole);
  const [addingRole, setAddingRole] = useState(false);
  const [roleKeyTouched, setRoleKeyTouched] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);

  const roleOptions = useMemo(() => (roles && roles.length ? roles : FALLBACK_ROLES), [roles]);

  const load = async () => {
    setLoading(true); setError(""); setNotice("");
    try {
      const [res] = await Promise.all([getPatients(), getRoles ? getRoles() : Promise.resolve(null)]);
      if (res && res.success === false) setError(res.message || "Unable to load users.");
      else if (res?.derived) setNotice(res.message || "Showing derived user data.");
    } finally { setLoading(false); }
  };

  useEffect(() => { if (accessToken) load(); }, [accessToken]); // eslint-disable-line

  const apptCountByUser = useMemo(() => {
    const map = {};
    for (const a of appointments) { const id = String(a.userId); map[id] = (map[id] || 0) + 1; }
    return map;
  }, [appointments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => [p.name, p.email, p.phone, p.role, p.isActive === false ? "deactivated inactive" : "active"].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [patients, query]);

  const roleLabel = (roleKey) => roleOptions.find((r) => r.key === roleKey)?.name || roleKey || "Patient";

  const toggleStatus = async (patient) => {
    const next = patient.isActive === false;
    if (!window.confirm(`Are you sure you want to ${next ? "activate" : "deactivate"} this account?`)) return;
    setUpdatingId(String(patient._id));
    try {
      const res = await setPatientStatus(patient._id, next);
      if (res && res.success === false && String(res.message || "").toLowerCase().includes("route not found")) setError("Endpoint not found. Restart the backend server and try again.");
    } finally { setUpdatingId(""); }
  };

  const startEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name || "", email: p.email || "", phone: p.phone || "", dob: p.dob || "", gender: p.gender || "Not Selected", role: p.role || "patient", isActive: p.isActive !== false, address: { line1: p.address?.line1 || "", line2: p.address?.line2 || "", city: p.address?.city || "", state: p.address?.state || "", zipcode: p.address?.zipcode || "" } });
  };

  const saveEdit = async (e) => {
    e.preventDefault(); if (!editing?._id) return; setSaving(true);
    try {
      const res = await updatePatient({ userId: editing._id, ...form });
      if (res?.success) setEditing(null);
      else if (res && String(res.message || "").toLowerCase().includes("route not found")) setError("Update endpoint not found. Restart backend and try again.");
    } finally { setSaving(false); }
  };

  const onRoleQuickChange = async (p, role) => { setUpdatingId(String(p._id)); try { await updatePatient({ userId: p._id, role }); } finally { setUpdatingId(""); } };

  const submitNewUser = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await addUser(newUser);
      if (res?.success) { setShowAddUser(false); setNewUser(emptyNewUser); }
      else if (res && String(res.message || "").toLowerCase().includes("route not found")) setError("Add-user endpoint not found. Restart backend and try again.");
    } finally { setSaving(false); }
  };

  const togglePermission = (permKey) => {
    setNewRole((prev) => {
      const has = prev.permissions.includes(permKey);
      if (permKey === "full_admin") return { ...prev, permissions: has ? [] : ["full_admin"] };
      const next = has ? prev.permissions.filter((p) => p !== permKey) : [...prev.permissions.filter((p) => p !== "full_admin"), permKey];
      return { ...prev, permissions: next };
    });
  };

  const startEditRole = (role) => {
    setEditingRoleId(role._id); setRoleKeyTouched(true); setTab("roles");
    setNewRole({ name: role.name || "", key: role.key || "", description: role.description || "", permissions: Array.isArray(role.permissions) ? role.permissions : [] });
  };
  const cancelEditRole = () => { setEditingRoleId(null); setRoleKeyTouched(false); setNewRole(emptyRole); };
  const submitNewRole = async (e) => {
    e.preventDefault();
    if (!newRole.name.trim()) return;
    if (newRole.permissions.length === 0) { setError("Select at least one permission (or Full admin control)."); return; }
    setAddingRole(true);
    try {
      const payload = { ...newRole, key: newRole.key || slugifyRole(newRole.name) };
      const res = editingRoleId ? await updateRole({ roleId: editingRoleId, ...payload }) : await addRole(payload);
      if (res?.success) { setNewRole(emptyRole); setRoleKeyTouched(false); setEditingRoleId(null); setError(""); }
    } finally { setAddingRole(false); }
  };
  const onDeleteRole = async (role) => {
    if (!role?._id || role.isSystem) return;
    if (!window.confirm(`Delete role "${role.name}"? Users with this role will be reassigned to Patient.`)) return;
    setAddingRole(true);
    try { const res = await deleteRole({ roleId: role._id, reassignTo: "patient" }); if (res?.success && editingRoleId === role._id) cancelEditRole(); } finally { setAddingRole(false); }
  };

  const fullAdminSelected = newRole.permissions.includes("full_admin");

  return (
    <div className="m-1 sm:m-2">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Users & Roles</h1>
          <p className="text-slate-500 text-sm mt-1">Manage accounts, access, and permissions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users..." className="w-full sm:w-64 p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary" />
          <button onClick={() => setShowAddUser(true)} className="px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700">Add user</button>
          <button onClick={load} className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50">{loading ? "Loading..." : "Refresh"}</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[
          { label: "Users", value: patients.length, cls: "text-slate-900" },
          { label: "Active", value: patients.filter((p) => p.isActive !== false).length, cls: "text-green-700" },
          { label: "Deactivated", value: patients.filter((p) => p.isActive === false).length, cls: "text-red-700" },
          { label: "Roles", value: roleOptions.length, cls: "text-slate-900" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-lg px-4 py-3">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={`text-xl font-semibold mt-1 ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">
          <span className="font-medium">Action needed:</span> {error}
          <span className="text-red-600/90"> {String(error).toLowerCase().includes("route not found") ? "Restart backend (cd backend && npm run dev)." : ""}</span>
        </div>
      )}
      {notice && !error && <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-800">{notice}</div>}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
        <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-200">
          {[
            { key: "users", label: `Users (${filtered.length})` },
            { key: "roles", label: `Roles & Permissions (${roleOptions.length})` },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition ${tab === t.key ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "users" && (
          <div className="overflow-x-auto">
            <div className="hidden md:grid grid-cols-[2fr_1.7fr_1fr_1.1fr_0.5fr_0.7fr_1.2fr] gap-3 px-5 py-3 border-b bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <p>User</p><p>Email</p><p>Phone</p><p>Role</p><p>Appts</p><p>Status</p><p>Actions</p>
            </div>
            {loading && patients.length === 0 ? (
              <p className="p-6 text-slate-500 text-sm">Loading users...</p>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center"><p className="text-slate-700 text-sm font-medium">No users found.</p><p className="text-slate-500 text-sm mt-1">Try a different search or add a user.</p></div>
            ) : (
              filtered.map((p) => {
                const active = p.isActive !== false;
                const busy = updatingId === String(p._id);
                return (
                  <div key={p._id} className="grid grid-cols-1 md:grid-cols-[2fr_1.7fr_1fr_1.1fr_0.5fr_0.7fr_1.2fr] gap-2 md:gap-3 px-5 py-3 border-b last:border-b-0 items-center text-sm hover:bg-slate-50/60">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={p.image || "https://via.placeholder.com/40"} alt={p.name} className="w-9 h-9 rounded-full object-cover bg-slate-100 border border-slate-200 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 truncate">{p.name || "Unnamed"}</p>
                        <p className="text-xs text-slate-500 md:hidden truncate">{p.email}</p>
                      </div>
                    </div>
                    <p className="text-slate-600 hidden md:block truncate">{p.email}</p>
                    <p className="text-slate-600 truncate">{p.phone || "—"}</p>
                    <div>
                      <select value={p.role || "patient"} onChange={(e) => onRoleQuickChange(p, e.target.value)} disabled={busy} className="w-full p-2 border border-slate-200 rounded-md text-xs bg-white">
                        {roleOptions.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
                        {p.role && !roleOptions.some(r=>r.key===p.role) && <option value={p.role}>{p.role}</option>}
                      </select>
                    </div>
                    <p className="text-slate-700 font-medium">{apptCountByUser[String(p._id)] || 0}</p>
                    <div><span className={`text-[11px] px-2 py-1 rounded-full ${active ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{active ? "Active" : "Off"}</span></div>
                    <div className="flex gap-1.5">
                      <button onClick={() => startEdit(p)} className="text-xs px-2.5 py-1.5 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50">Edit</button>
                      <button onClick={() => toggleStatus(p)} disabled={busy} className={`text-xs px-2.5 py-1.5 rounded-md border ${active ? "border-red-200 text-red-600 hover:bg-red-50" : "border-green-200 text-green-700 hover:bg-green-50"} ${busy ? "opacity-60 cursor-not-allowed" : ""}`}>{busy ? "..." : active ? "Deactivate" : "Activate"}</button>
                    </div>
                  </div>
                );
              })
            )}
            <div className="px-5 py-3 text-xs text-slate-400">Showing {filtered.length} of {patients.length} users</div>
          </div>
        )}

        {tab === "roles" && (
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <form onSubmit={submitNewRole} className="xl:col-span-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{editingRoleId ? "Edit role" : "Create role"}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{editingRoleId ? "Update role details and permissions." : "Define a role and choose permissions."}</p>
                  </div>
                  {editingRoleId && <button type="button" onClick={cancelEditRole} className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-md text-slate-600 hover:bg-slate-50">Cancel</button>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Role name</label>
                    <input value={newRole.name} onChange={(e)=>{ const name=e.target.value; setNewRole(p=>({...p,name, key: roleKeyTouched ? p.key : slugifyRole(name)})); }} placeholder="e.g. Lab Technician" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Role key</label>
                    <input value={newRole.key} onChange={(e)=>{ setRoleKeyTouched(true); setNewRole(p=>({...p,key:slugifyRole(e.target.value)})); }} placeholder="lab_technician" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Description (optional)</label>
                  <input value={newRole.description} onChange={(e)=>setNewRole(p=>({...p,description:e.target.value}))} placeholder="Short description" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-medium text-slate-700">Permissions</label>
                    <span className="text-[11px] text-slate-500">{fullAdminSelected ? "Full admin selected" : `${newRole.permissions.length} selected`}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-auto pr-1">
                    {PERMISSION_OPTIONS.map((perm) => {
                      const checked = newRole.permissions.includes(perm.key);
                      const disabled = fullAdminSelected && perm.key !== "full_admin";
                      const isFull = perm.key === "full_admin";
                      return (
                        <label key={perm.key} className={`flex items-start gap-2 rounded-md border px-2.5 py-2 cursor-pointer ${checked ? (isFull ? "border-amber-300 bg-amber-50" : "border-blue-200 bg-blue-50/50") : "border-slate-200 hover:bg-slate-50"} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}>
                          <input type="checkbox" checked={checked} disabled={disabled} onChange={() => togglePermission(perm.key)} className="mt-0.5 rounded border-slate-300" />
                          <div className="min-w-0">
                            <p className={`text-xs font-medium leading-4 ${isFull ? "text-amber-900" : "text-slate-800"}`}>{perm.label}</p>
                            <p className="text-[11px] text-slate-500 leading-4">{perm.desc}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <button type="submit" disabled={addingRole} className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium text-white ${addingRole ? "bg-blue-400 cursor-not-allowed" : "bg-slate-900 hover:bg-slate-800"}`}>
                  {addingRole ? (editingRoleId ? "Saving..." : "Creating...") : (editingRoleId ? "Save role changes" : "Create role")}
                </button>
              </form>

              <div className="xl:col-span-7">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">Existing roles</h3>
                  <span className="text-xs text-slate-500">{roleOptions.length} total</span>
                </div>
                <div className="space-y-2 max-h-[560px] overflow-auto pr-1">
                  {roleOptions.map((r) => (
                    <div key={r._id || r.key} className={`border rounded-lg p-3 ${editingRoleId === r._id ? "border-blue-300 bg-blue-50/30" : "border-slate-200"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-slate-900">{r.name}</p>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">{r.key}</span>
                            {r.isSystem && <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">system</span>}
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{r.description || "No description"}</p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <button type="button" onClick={() => startEditRole(r)} className="text-xs px-2.5 py-1.5 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50">Edit</button>
                          {!r.isSystem && <button type="button" onClick={() => onDeleteRole(r)} className="text-xs px-2.5 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50">Delete</button>}
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(r.permissions || []).length === 0 ? (
                          <span className="text-[11px] text-slate-400">No permissions</span>
                        ) : (r.permissions || []).includes("full_admin") ? (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-100">Full admin control</span>
                        ) : (
                          (r.permissions || []).slice(0, 6).map((perm) => (
                            <span key={perm} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{(PERMISSION_OPTIONS.find(x=>x.key===perm)?.label || perm)}</span>
                          ))
                        )}
                        {(r.permissions || []).length > 6 && !(r.permissions || []).includes("full_admin") && <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">+{(r.permissions || []).length - 6} more</span>}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 mt-3">System roles can be edited but not deleted. Deleting a custom role reassigns its users to Patient.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {showAddUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => !saving && setShowAddUser(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div><h3 className="text-xl font-bold text-slate-900">Add user</h3><p className="text-sm text-slate-500 mt-1">Create a new account and assign a role.</p></div>
              <button onClick={() => !saving && setShowAddUser(false)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            <form onSubmit={submitNewUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Full name</label><input value={newUser.name} onChange={(e)=>setNewUser(p=>({...p,name:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" required /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Email</label><input type="email" value={newUser.email} onChange={(e)=>setNewUser(p=>({...p,email:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" required /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Temporary password</label><input type="password" minLength={8} value={newUser.password} onChange={(e)=>setNewUser(p=>({...p,password:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" required placeholder="At least 8 characters" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select value={newUser.role} onChange={(e)=>setNewUser(p=>({...p,role:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white">
                    {roleOptions.map(r => <option key={r.key} value={r.key}>{r.name}</option>)}
                  </select>
                </div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Phone</label><input value={newUser.phone} onChange={(e)=>setNewUser(p=>({...p,phone:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                  <select value={newUser.gender} onChange={(e)=>setNewUser(p=>({...p,gender:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white">
                    {["Not Selected","Male","Female","Other"].map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={!!newUser.isActive} onChange={(e)=>setNewUser(p=>({...p,isActive:e.target.checked}))} className="rounded border-slate-300" />Account active</label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => !saving && setShowAddUser(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
                <button type="submit" disabled={saving} className={`px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium ${saving ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700"}`}>{saving ? "Creating..." : "Create user"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => !saving && setEditing(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div><h3 className="text-xl font-bold text-slate-900">Edit user</h3><p className="text-sm text-slate-500 mt-1">Update account details, role, and access.</p></div>
              <button onClick={() => !saving && setEditing(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            <form onSubmit={saveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Full name</label><input value={form.name} onChange={(e)=>setForm(p=>({...p,name:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" required /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Email</label><input type="email" value={form.email} onChange={(e)=>setForm(p=>({...p,email:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" required /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Phone</label><input value={form.phone} onChange={(e)=>setForm(p=>({...p,phone:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Date of birth</label><input type="date" value={form.dob || ""} onChange={(e)=>setForm(p=>({...p,dob:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Gender</label><select value={form.gender} onChange={(e)=>setForm(p=>({...p,gender:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white">{["Not Selected","Male","Female","Other"].map(g => <option key={g} value={g}>{g}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select value={form.role} onChange={(e)=>setForm(p=>({...p,role:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white">
                    {roleOptions.map(r => <option key={r.key} value={r.key}>{r.name}</option>)}
                    {form.role && !roleOptions.some(r=>r.key===form.role) && <option value={form.role}>{form.role}</option>}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Address line 1</label><input value={form.address.line1} onChange={(e)=>setForm(p=>({...p,address:{...p.address,line1:e.target.value}}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Address line 2</label><input value={form.address.line2} onChange={(e)=>setForm(p=>({...p,address:{...p.address,line2:e.target.value}}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">City</label><input value={form.address.city} onChange={(e)=>setForm(p=>({...p,address:{...p.address,city:e.target.value}}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">State</label><input value={form.address.state} onChange={(e)=>setForm(p=>({...p,address:{...p.address,state:e.target.value}}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Zip</label><input value={form.address.zipcode} onChange={(e)=>setForm(p=>({...p,address:{...p.address,zipcode:e.target.value}}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" /></div>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={!!form.isActive} onChange={(e)=>setForm(p=>({...p,isActive:e.target.checked}))} className="rounded border-slate-300" />Account active</label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => !saving && setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
                <button type="submit" disabled={saving} className={`px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium ${saving ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700"}`}>{saving ? "Saving..." : "Save changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;

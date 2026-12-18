'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Users as UsersIcon,
  UserPlus,
  Shield,
  Building,
  Briefcase,
  Search,
  CheckCircle2,
  X,
  Phone,
  Mail,
  Calendar,
  Lock,
  DollarSign,
  Crown,
} from 'lucide-react';
import { getISTDateAndTime } from '@/lib/timezone';

const ROLES = [
  { id: 'super_admin', label: 'MD (Managing Director)', badge: 'MD', color: 'badge-3d-purple' },
  { id: 'operations_manager', label: 'Branch Manager', badge: 'Branch Manager', color: 'badge-3d-blue' },
  { id: 'accountant', label: 'Accountant', badge: 'Accountant', color: 'badge-3d-amber' },
  { id: 'staff', label: 'Media Manager', badge: 'Media Manager', color: 'badge-3d-green' },
];

const BRANCHES = [
  'Head Office (Bhopal)',
  'Delhi NCR Branch',
  'Indore Branch',
  'Lucknow Branch',
  'Raipur Branch',
];

export default function UsersManagementPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    designation: 'Media Executive',
    branch: 'Head Office (Bhopal)',
    department: 'Media Operations',
    salary: '35000',
    phone: '',
    joiningDate: getISTDateAndTime().date,
  });

  const fetchUsers = async () => {
    try {
      const [uRes, meRes] = await Promise.all([
        fetch('/api/users').then((r) => r.json()),
        fetch('/api/auth/me').then((r) => r.json()),
      ]);
      if (meRes?.user) setCurrentUser(meRes.user);
      setUsersList(uRes.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setForm({
      name: '',
      email: '',
      password: '',
      role: 'staff',
      designation: 'Media Executive',
      branch: 'Head Office (Bhopal)',
      department: 'Media Operations',
      salary: '35000',
      phone: '',
      joiningDate: getISTDateAndTime().date,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (u: any) => {
    setEditingUser(u);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      designation: u.designation || 'Executive',
      branch: u.branch || 'Head Office (Bhopal)',
      department: u.department || 'Operations',
      salary: String(u.salary || 35000),
      phone: u.phone || '',
      joiningDate: u.joiningDate || getISTDateAndTime().date,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      if (editingUser) {
        const res = await fetch('/api/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingUser.id,
            ...form,
          }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || 'Failed to update user');
        setSuccessMsg('Team member updated successfully!');
      } else {
        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || 'Failed to add user');
        setSuccessMsg('New team member added successfully!');
      }
      toast.success(editingUser ? 'Team member updated!' : 'New team member added!');
      setIsModalOpen(false);
      await fetchUsers();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: any) => {
    try {
      await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: u.id,
          isActive: u.isActive === 1 ? 0 : 1,
        }),
      });
      await fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = usersList.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.designation && u.designation.toLowerCase().includes(search.toLowerCase()));
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesBranch = branchFilter === 'ALL' || u.branch === branchFilter;
    return matchesSearch && matchesRole && matchesBranch;
  });

  const mdCount = usersList.filter((u) => u.role === 'super_admin').length;
  const managerCount = usersList.filter((u) => u.role === 'operations_manager').length;
  const accountantCount = usersList.filter((u) => u.role === 'accountant').length;
  const staffCount = usersList.filter((u) => u.role === 'staff').length;

  return (
    <DashboardLayout>
      {currentUser && currentUser.role !== 'super_admin' ? (
        <div className="max-w-xl mx-auto my-12 neo-glass-card p-6 md:p-8 text-center space-y-4 border border-rose-200 dark:border-rose-900 shadow-xl">
          <div className="h-16 w-16 mx-auto rounded-3xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-inner">
            <Lock className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Access Restricted — MD (Managing Director) Only
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Only the Managing Director (MD) is authorized to view company salary records, configure user credentials, and assign administrative roles.
            </p>
          </div>
          <div className="pt-2">
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs shadow-md hover:scale-105 transition"
            >
              Return to Operations Dashboard →
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-4 md:space-y-6">
        {/* Header with macOS Traffic Lights & VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-indigo-600 ml-1.5 flex items-center gap-1">
                <UsersIcon className="h-3.5 w-3.5" />
                <span>Enterprise User Base</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              Team Directory & Role Management
            </h1>
            <p className="text-xs text-slate-500">
              Role-Based Access Control (MD, Branch Managers, Accountants, Media Managers)
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="neo-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold shadow-md transition-all self-start sm:self-auto cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Team Member</span>
          </button>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Role Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="neo-glass-card p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">MD</span>
              <Crown className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <div className="text-xl font-black text-purple-700">{mdCount}</div>
            <span className="text-[10px] text-slate-400 block font-medium">Executive Board</span>
          </div>

          <div className="neo-glass-card p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Branch Managers</span>
              <Building className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="text-xl font-black text-blue-700">{managerCount}</div>
            <span className="text-[10px] text-slate-400 block font-medium">Regional Branches</span>
          </div>

          <div className="neo-glass-card p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accountants</span>
              <DollarSign className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <div className="text-xl font-black text-amber-700">{accountantCount}</div>
            <span className="text-[10px] text-slate-400 block font-medium">Finance & Invoicing</span>
          </div>

          <div className="neo-glass-card p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Media Managers</span>
              <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-emerald-700">{staffCount}</div>
            <span className="text-[10px] text-slate-400 block font-medium">RO & Operations</span>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="neo-glass-card p-3 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or designation..."
              className="w-full text-xs outline-none bg-transparent placeholder-slate-400 font-medium pl-9 pr-3 py-1.5"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="neo-recessed-well text-xs p-1.5 font-semibold text-slate-700 w-full sm:w-auto"
            >
              <option value="ALL">All Roles</option>
              <option value="super_admin">MD (Managing Director)</option>
              <option value="operations_manager">Branch Manager</option>
              <option value="accountant">Accountant</option>
              <option value="staff">Media Manager</option>
            </select>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="neo-recessed-well text-xs p-1.5 font-semibold text-slate-700 w-full sm:w-auto"
            >
              <option value="ALL">All Branches</option>
              {BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block neo-glass-card overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="px-4 py-3">Employee Name</th>
                <th className="px-4 py-3">Role & Access</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Branch Office</th>
                <th className="px-4 py-3">Monthly Salary</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-4">
                    <SkeletonTable rows={4} cols={7} />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-xs">No team members found.</td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const roleObj = ROLES.find((r) => r.id === u.role) || ROLES[3];
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${roleObj.color}`}>
                          {roleObj.badge}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {u.designation}
                        <span className="text-[10px] text-slate-400 block font-normal">{u.department}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-medium">{u.branch}</td>
                      <td className="px-4 py-3 font-bold text-blue-700">₹{Number(u.salary || 35000).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleActive(u)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                            u.isActive === 1
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {u.isActive === 1 ? '● Active' : '○ Suspended'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleOpenEdit(u)}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          Edit Profile →
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View: Distinct VisionOS Glass Cards */}
        <div className="md:hidden space-y-3">
          {loading ? (
            <SkeletonCards count={2} />
          ) : filtered.length === 0 ? (
            <div className="neo-glass-card p-6 text-center text-slate-400 text-xs">No team members found.</div>
          ) : (
            filtered.map((u) => {
              const roleObj = ROLES.find((r) => r.id === u.role) || ROLES[3];
              return (
                <div key={u.id} className="neo-glass-card p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-sm text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${roleObj.color}`}>
                      {roleObj.badge}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-700">
                    {u.designation} • <span className="text-slate-500">{u.branch}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 font-medium gap-2 flex-wrap">
                    <span className="font-bold text-blue-700">₹{Number(u.salary || 35000).toLocaleString('en-IN')}/mo</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(u)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                          u.isActive === 1
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {u.isActive === 1 ? 'Active' : 'Suspended'}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="text-blue-600 font-bold hover:underline cursor-pointer"
                      >
                        Edit Profile →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add / Edit Team Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="neo-glass-card bg-white dark:bg-slate-900 max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {editingUser ? 'Edit Team Member Profile' : 'Add New Team Member'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Vikram Malhotra"
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="vikram@nationalmedia.in"
                    className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {editingUser ? 'Password (Leave blank to keep current)' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min 6 characters"
                    className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">System Role *</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                  >
                    <option value="super_admin">MD (Managing Director)</option>
                    <option value="operations_manager">Branch Manager</option>
                    <option value="accountant">Accountant</option>
                    <option value="staff">Media Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="e.g. Senior Creative Director"
                    className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Branch Office *</label>
                  <select
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Monthly Salary (CTC ₹) *</label>
                  <input
                    type="number"
                    required
                    value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-bold text-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="neo-btn-primary px-5 py-2 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingUser ? 'Update Profile' : 'Add Team Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </DashboardLayout>
  );
}

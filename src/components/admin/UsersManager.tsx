import { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Shield,
  UserCheck,
  Ban,
  Trash2,
  X,
  Mail,
  MapPin,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../lib/format';
import type { StoreUser } from '../../types';
import { toast } from 'sonner';

export function UsersManager() {
  const { users, addUser, updateUser, deleteUser } = useData();
  const { user: currentUser } = useAuth();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'customer'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Suspended'>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: 'Lagos, NG',
    role: 'customer' as StoreUser['role'],
    status: 'Active' as StoreUser['status'],
  });

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.location || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, query]);

  const metrics = useMemo(() => {
    const active = users.filter((u) => u.status === 'Active').length;
    const admins = users.filter((u) => u.role === 'admin').length;
    const totalSpend = users.reduce((sum, u) => sum + u.totalSpent, 0);
    return { total: users.length, active, admins, totalSpend };
  }, [users]);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase())) {
      toast.error('A user with this email already exists');
      return;
    }
    addUser({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      location: form.location.trim() || undefined,
      role: form.role,
      status: form.status,
    });
    toast.success(`Added user "${form.name.trim()}"`);
    setForm({
      name: '',
      email: '',
      phone: '',
      location: 'Lagos, NG',
      role: 'customer',
      status: 'Active',
    });
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* User Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">All Users</p>
          <p className="tabular-price text-2xl font-extrabold text-slate-900 mt-1">
            {metrics.total}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active</p>
          <p className="tabular-price text-2xl font-extrabold text-green-600 mt-1">
            {metrics.active}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Admins</p>
          <p className="tabular-price text-2xl font-extrabold text-blue-600 mt-1">
            {metrics.admins}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Lifetime Value
          </p>
          <p className="tabular-price text-2xl font-extrabold text-slate-900 mt-1">
            {formatPrice(metrics.totalSpend)}
          </p>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-xl">
                Users & Customers ({filtered.length})
              </h2>
              <p className="text-xs text-slate-500">
                Inspect all registered accounts, roles, order counts, and lifetime spend.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-xs shrink-0"
          >
            <UserPlus className="w-4 h-4" /> Add User
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, or city..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'admin' | 'customer')}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700"
            >
              <option value="all">All Roles</option>
              <option value="customer">Customers</option>
              <option value="admin">Admins</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'Active' | 'Suspended')
              }
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700"
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="text-left py-3 px-4 font-semibold rounded-tl-xl">User</th>
                <th className="text-left py-3 px-4 font-semibold">Location</th>
                <th className="text-left py-3 px-4 font-semibold">Role</th>
                <th className="text-left py-3 px-4 font-semibold">Orders</th>
                <th className="text-left py-3 px-4 font-semibold">Total Spent</th>
                <th className="text-left py-3 px-4 font-semibold">Status</th>
                <th className="text-right py-3 px-4 font-semibold rounded-tr-xl">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isSelf =
                  currentUser && u.email.toLowerCase() === currentUser.email.toLowerCase();
                return (
                  <tr
                    key={u.id}
                    className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            u.role === 'admin'
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span className="truncate">{u.name}</span>
                            {isSelf && (
                              <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3 shrink-0" /> {u.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {u.location || 'Nigeria'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          u.role === 'admin'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.role === 'admin' ? (
                          <Shield className="w-3 h-3" />
                        ) : (
                          <UserCheck className="w-3 h-3" />
                        )}
                        {u.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 tabular-price font-semibold text-slate-700">
                      {u.ordersCount}
                    </td>
                    <td className="py-3.5 px-4 tabular-price font-bold text-slate-900">
                      {formatPrice(u.totalSpent)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          u.status === 'Active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          disabled={Boolean(isSelf)}
                          title={u.role === 'admin' ? 'Demote to Customer' : 'Promote to Admin'}
                          onClick={() => {
                            const nextRole = u.role === 'admin' ? 'customer' : 'admin';
                            updateUser(u.id, { role: nextRole });
                            toast.success(`${u.name} is now ${nextRole}`);
                          }}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 disabled:opacity-30"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(isSelf)}
                          title={u.status === 'Active' ? 'Suspend user' : 'Activate user'}
                          onClick={() => {
                            const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
                            updateUser(u.id, { status: nextStatus });
                            toast.success(`${u.name} marked as ${nextStatus}`);
                          }}
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 disabled:opacity-30"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(isSelf)}
                          title="Delete user"
                          onClick={() => {
                            if (window.confirm(`Remove user "${u.name}"?`)) {
                              deleteUser(u.id);
                              toast.success('User removed');
                            }
                          }}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No users match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">Add Store User</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Tunde Adeyemi"
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Email Address *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="tunde@example.com"
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+234 800..."
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Location</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, role: e.target.value as StoreUser['role'] }))
                    }
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, status: e.target.value as StoreUser['status'] }))
                    }
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

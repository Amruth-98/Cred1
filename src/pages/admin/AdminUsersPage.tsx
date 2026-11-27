import React, { useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { FormInput } from '../../components/FormInput';
import { Modal } from '../../components/Modal';
import { SearchBar } from '../../components/SearchBar';
import { useCredSure } from '../../services/credSureStore';
import type { User, UserRole, UserStatus } from '../../types/credsure';

export function AdminUsersPage() {
  const { users, addDemoUser, updateUserRoleOrStatus } = useCredSure();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('agency');
  const [organization, setOrganization] = useState('');
  const [formError, setFormError] = useState('');

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !email.trim() || !organization.trim()) {
      setFormError('Name, email, and organization are required.');
      return;
    }
    const res = addDemoUser({ name, email, role, organization });
    if (!res.ok) {
      setFormError(res.error || 'Unable to add user.');
      return;
    }
    setName('');
    setEmail('');
    setRole('agency');
    setOrganization('');
    setIsAddOpen(false);
  };

  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div>
          <div className="font-medium text-white">{u.name}</div>
          <div className="font-mono-id text-[11px] text-[#A9B4D6]">{u.email}</div>
        </div>
      ),
    },
    {
      key: 'organization',
      header: 'Organization',
      render: (u) => <span className="text-[#C7D0EA]">{u.organization}</span>,
    },
    {
      key: 'role',
      header: 'Assigned Role',
      render: (u) => (
        <select
          aria-label={`Assign role for ${u.name}`}
          value={u.role}
          onChange={(e) =>
            updateUserRoleOrStatus(u.id, { role: e.target.value as UserRole })
          }
          className="rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] text-white outline-none focus:border-[#D4A84B]"
        >
          <option value="agency">Verification Agency</option>
          <option value="institution">Educational Institution</option>
          <option value="admin">Administrator</option>
        </select>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <span
          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
            u.status === 'Active'
              ? 'border-[#34D399]/30 bg-[#34D399]/12 text-[#34D399]'
              : 'border-[#F43F5E]/30 bg-[#F43F5E]/12 text-[#F43F5E]'
          }`}
        >
          {u.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Account Control',
      align: 'right',
      render: (u) => {
        const nextStatus: UserStatus =
          u.status === 'Active' ? 'Suspended' : 'Active';
        return (
          <button
            type="button"
            onClick={() => updateUserRoleOrStatus(u.id, { status: nextStatus })}
            className="rounded-lg border border-[#26336B] bg-[#0B1433] px-3 py-1.5 text-[12px] font-medium text-[#C7D0EA] transition-colors hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
          >
            {u.status === 'Active' ? 'Suspend' : 'Activate'}
          </button>
        );
      },
    },
  ];

  return (
    <DashboardLayout
      title="User Management"
      headerRight={
        <div className="flex items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search users..."
            ariaLabel="Search users"
            className="w-52 sm:w-64"
          />
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Demo User</span>
          </button>
        </div>
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-sora text-[16px] font-medium text-white">
              Registered Platform Accounts
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              Assign roles and toggle account access. All modifications are recorded in audit logs.
            </p>
          </div>
          <span className="font-mono-id text-[12px] text-[#A9B4D6] tabular-nums">
            {filteredUsers.length} users
          </span>
        </div>

        <DataTable columns={columns} data={filteredUsers} rowKey={(u) => u.id} />
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Demo User"
        subtitle="Create a new demonstration account and assign its system role"
      >
        <form onSubmit={handleAddUser} className="flex flex-col gap-4">
          <FormInput
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Dr. Priya Nair"
            required
          />
          <FormInput
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. priya.nair@credsure.demo"
            required
          />
          <FormInput
            label="Organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="e.g. Veltech University"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-user-role"
              className="text-[12px] font-medium text-[#C7D0EA]"
            >
              Role
            </label>
            <select
              id="new-user-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#D4A84B]"
            >
              <option value="agency">Verification Agency</option>
              <option value="institution">Educational Institution</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          {formError ? (
            <p className="text-[12px] text-[#F43F5E]">{formError}</p>
          ) : null}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2 text-[13px] font-medium text-[#C7D0EA] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-gradient rounded-[10px] px-4 py-2 text-[13px] font-medium text-white"
            >
              Create User
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

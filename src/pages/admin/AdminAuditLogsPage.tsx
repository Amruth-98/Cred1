import React, { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { AuditLogTable } from '../../components/AuditLogTable';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SearchBar } from '../../components/SearchBar';
import { useCredSure } from '../../services/credSureStore';
import type { AuditAction, UserRole } from '../../types/credsure';

const ACTION_OPTIONS: AuditAction[] = [
  'Login',
  'Logout',
  'Record Created',
  'Record Modified',
  'Verification Requested',
  'Result Generated',
  'Institutional Review',
  'Institutional Response',
  'User Management',
  'Institution Management',
];

export function AdminAuditLogsPage() {
  const { auditLogs } = useCredSure();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [actionFilter, setActionFilter] = useState<'all' | AuditAction>('all');
  const [dateFilter, setDateFilter] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (roleFilter !== 'all' && log.userRole !== roleFilter) return false;
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (dateFilter) {
        const logDate = new Date(log.timestamp).toISOString().slice(0, 10);
        if (logDate !== dateFilter) return false;
      }
      if (!q) return true;
      return (
        log.logId.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.relatedId.toLowerCase().includes(q) ||
        log.outcome.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, search, roleFilter, actionFilter, dateFilter]);

  return (
    <DashboardLayout
      title="Audit Logs"
      headerRight={
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search log ID, user, outcome..."
          ariaLabel="Search audit logs"
          className="w-56 sm:w-72"
        />
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        {/* Filter Controls */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#26336B] pb-4 mb-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-role"
                className="text-[11px] font-medium text-[#A9B4D6]"
              >
                Filter by Role
              </label>
              <select
                id="filter-role"
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as 'all' | UserRole)
                }
                className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3 py-2 text-[12px] text-white outline-none focus:border-[#D4A84B]"
              >
                <option value="all">All Roles</option>
                <option value="agency">Verification Agency</option>
                <option value="institution">Educational Institution</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-action"
                className="text-[11px] font-medium text-[#A9B4D6]"
              >
                Filter by Action
              </label>
              <select
                id="filter-action"
                value={actionFilter}
                onChange={(e) =>
                  setActionFilter(e.target.value as 'all' | AuditAction)
                }
                className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3 py-2 text-[12px] text-white outline-none focus:border-[#D4A84B]"
              >
                <option value="all">All Actions</option>
                {ACTION_OPTIONS.map((action) => (
                  <option key={action} value={action}>
                    {action}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-date"
                className="text-[11px] font-medium text-[#A9B4D6]"
              >
                Filter by Date
              </label>
              <input
                id="filter-date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3 py-1.5 text-[12px] text-white outline-none focus:border-[#D4A84B]"
              />
            </div>

            {roleFilter !== 'all' || actionFilter !== 'all' || dateFilter ? (
              <button
                type="button"
                onClick={() => {
                  setRoleFilter('all');
                  setActionFilter('all');
                  setDateFilter('');
                }}
                className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3 py-2 text-[12px] font-medium text-[#D4A84B] hover:bg-[#1B2552]"
              >
                Clear Filters
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2 text-[12px] text-[#A9B4D6]">
            <Lock className="h-3.5 w-3.5 text-[#D4A84B]" aria-hidden="true" />
            <span>Read-only automatic audit trail ({filteredLogs.length} entries)</span>
          </div>
        </div>

        <AuditLogTable logs={filteredLogs} />
      </div>
    </DashboardLayout>
  );
}

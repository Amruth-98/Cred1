import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  Users,
} from 'lucide-react';
import { AuditLogTable } from '../../components/AuditLogTable';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SearchBar } from '../../components/SearchBar';
import { StatCard } from '../../components/StatCard';
import { useCredSure } from '../../services/credSureStore';

export function AdminDashboard() {
  const { users, institutions, records, requests, auditLogs } = useCredSure();
  const [logSearch, setLogSearch] = useState('');

  const totalStudentsCount = useMemo(
    () => new Set(records.map((r) => r.studentId.trim().toLowerCase())).size,
    [records]
  );

  const verifiedCount = useMemo(
    () => requests.filter((r) => r.status === 'VERIFIED').length,
    [requests]
  );
  const notFoundCount = useMemo(
    () => requests.filter((r) => r.status === 'NOT FOUND').length,
    [requests]
  );
  const furtherCount = useMemo(
    () =>
      requests.filter(
        (r) => r.status === 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION'
      ).length,
    [requests]
  );
  const pendingReviewsCount = useMemo(
    () =>
      requests.filter(
        (r) =>
          r.status === 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION' &&
          (!r.institutionalReview ||
            r.institutionalReview.decision === 'PENDING')
      ).length,
    [requests]
  );

  const totalRequests = requests.length;
  const pct = (count: number) =>
    totalRequests === 0 ? 0 : Math.round((count / totalRequests) * 100);

  const verifiedPct = pct(verifiedCount);
  const notFoundPct = pct(notFoundCount);
  const furtherPct =
    totalRequests === 0 ? 0 : Math.max(0, 100 - verifiedPct - notFoundPct);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    const list = q
      ? auditLogs.filter(
          (log) =>
            log.userName.toLowerCase().includes(q) ||
            log.action.toLowerCase().includes(q) ||
            log.outcome.toLowerCase().includes(q) ||
            log.relatedId.toLowerCase().includes(q)
        )
      : auditLogs;
    return list.slice(0, 8);
  }, [auditLogs, logSearch]);

  return (
    <DashboardLayout
      title="System Overview"
      headerRight={
        <SearchBar
          value={logSearch}
          onChange={setLogSearch}
          placeholder="Search logs..."
          ariaLabel="Search logs"
          className="w-56 sm:w-64"
        />
      }
    >
      {/* Top Row: Four Core Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={users.length}
          valueColorClass="text-white"
          subtitle="Across 3 system roles"
          icon={<Users className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Total Institutions"
          value={institutions.length}
          valueColorClass="text-[#D4A84B]"
          subtitle="Registered demonstration registries"
          icon={<Building2 className="h-4 w-4 text-[#D4A84B]" aria-hidden="true" />}
        />
        <StatCard
          label="Total Academic Records"
          value={records.length}
          valueColorClass="text-[#67E8F9]"
          subtitle="Authenticated UCID records"
          icon={<FolderKanban className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />}
        />
        <StatCard
          label="Total Students"
          value={totalStudentsCount}
          valueColorClass="text-white"
          subtitle="Unique enrolled demonstration IDs"
          icon={<GraduationCap className="h-4 w-4 text-[#D4A84B]" aria-hidden="true" />}
        />
      </div>

      {/* Second Row: Three Verification & Review Metrics */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Verification Requests"
          value={requests.length}
          valueColorClass="text-[#A5B4FC]"
          subtitle="Submitted credential checks"
          icon={<FileCheck2 className="h-4 w-4 text-[#A5B4FC]" aria-hidden="true" />}
        />
        <StatCard
          label="Verified Credentials"
          value={verifiedCount}
          valueColorClass="text-[#34D399]"
          subtitle={`${verifiedPct}% match rate`}
          icon={<CheckCircle2 className="h-4 w-4 text-[#34D399]" aria-hidden="true" />}
        />
        <StatCard
          label="Pending Reviews"
          value={pendingReviewsCount}
          valueColorClass="text-[#F59E0B]"
          subtitle="Awaiting institutional confirmation"
          icon={<Clock3 className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />}
        />
      </div>

      {/* Two-Column Layout */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* LEFT PANEL: Recent Audit Activity */}
        <section className="xl:col-span-7 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-sora text-[16px] font-medium text-white">
                Recent Audit Activity
              </h2>
              <p className="text-[12px] text-[#A9B4D6]">
                Automated chronological trail of authentication and verification events
              </p>
            </div>
            <Link
              to="/admin/audit-logs"
              className="text-[12px] font-medium text-[#D4A84B] hover:underline whitespace-nowrap shrink-0"
            >
              View All Logs
            </Link>
          </div>

          <AuditLogTable logs={filteredLogs} compact />
        </section>

        {/* RIGHT PANEL: Results Split */}
        <section className="xl:col-span-5 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-sora text-[16px] font-medium text-white">
              Results Split
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              Live outcome distribution across {totalRequests} verification requests
            </p>

            {/* Horizontal Segmented Progress Indicator */}
            <div className="mt-6">
              <div
                className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#0B1433] border border-[#26336B]"
                role="img"
                aria-label={`Verified ${verifiedPct}%, Not Found ${notFoundPct}%, Further Verification ${furtherPct}%`}
              >
                {verifiedPct > 0 ? (
                  <div
                    style={{ width: `${verifiedPct}%` }}
                    className="bg-[#34D399] transition-all duration-300"
                  />
                ) : null}
                {notFoundPct > 0 ? (
                  <div
                    style={{ width: `${notFoundPct}%` }}
                    className="bg-[#F43F5E] transition-all duration-300"
                  />
                ) : null}
                {furtherPct > 0 ? (
                  <div
                    style={{ width: `${furtherPct}%` }}
                    className="bg-[#F59E0B] transition-all duration-300"
                  />
                ) : null}
              </div>
            </div>

            {/* Breakdown List */}
            <div className="mt-6 space-y-3.5">
              <div className="flex items-center justify-between rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#34D399]" aria-hidden="true" />
                  <span className="text-[13px] font-medium text-white">
                    Verified
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-sora text-[15px] font-bold text-[#34D399]">
                    {verifiedCount}
                  </span>
                  <span className="w-11 text-right font-mono-id text-[12px] text-[#A9B4D6]">
                    {verifiedPct}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#F43F5E]" aria-hidden="true" />
                  <span className="text-[13px] font-medium text-white">
                    Not Found
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-sora text-[15px] font-bold text-[#F43F5E]">
                    {notFoundCount}
                  </span>
                  <span className="w-11 text-right font-mono-id text-[12px] text-[#A9B4D6]">
                    {notFoundPct}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" aria-hidden="true" />
                  <span className="text-[13px] font-medium text-white">
                    Further Verification
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-sora text-[15px] font-bold text-[#F59E0B]">
                    {furtherCount}
                  </span>
                  <span className="w-11 text-right font-mono-id text-[12px] text-[#A9B4D6]">
                    {furtherPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-[#26336B] pt-4 flex items-center justify-between text-[12px] text-[#A9B4D6]">
            <span>Rule-based verification engine</span>
            <Link
              to="/admin/records"
              className="font-medium text-[#D4A84B] hover:underline"
            >
              Inspect Records
            </Link>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

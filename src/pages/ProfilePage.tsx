import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useCredSure } from '../services/credSureStore';

const ROLE_PERMISSIONS: Record<string, string[]> = {
  institution: [
    'View institutional overview and metrics',
    'Add and upload authenticated academic records with automatic UCID generation',
    'Search, inspect, and edit stored institutional records',
    'Review escalated verification requests and submit separate manual confirmation',
  ],
  agency: [
    'View verification request statistics and recent history',
    'Submit credential details to the deterministic rule-based verification engine',
    'Extract certificate text using Tesseract.js / PDF OCR with manual correction',
    'Inspect, print, and download formatted verification reports',
  ],
  admin: [
    'Monitor system-wide statistics and real-time verification results split',
    'Manage demo users, role assignments, and account status',
    'Register and edit accredited educational institutions',
    'Inspect immutable system-wide audit logs with multi-field filtering',
  ],
};

export function ProfilePage() {
  const { currentUser, resetDemoEnvironment } = useCredSure();
  const [resetNotice, setResetNotice] = useState(false);

  if (!currentUser) return null;

  const permissions = ROLE_PERMISSIONS[currentUser.role] || [];

  const handleReset = () => {
    resetDemoEnvironment();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 3500);
  };

  return (
    <DashboardLayout title="Account Profile">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* User Summary */}
        <div className="lg:col-span-2 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
          <div className="border-b border-[#26336B] pb-4 mb-5">
            <h2 className="font-sora text-[17px] font-semibold text-white">
              Authenticated User Details
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              Demo-only session profile and assigned access permissions
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-4">
              <dt className="text-[11px] text-[#A9B4D6]">Full Name</dt>
              <dd className="mt-1 text-[14px] font-semibold text-white">
                {currentUser.name}
              </dd>
            </div>
            <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-4">
              <dt className="text-[11px] text-[#A9B4D6]">Email Address</dt>
              <dd className="mt-1 font-mono-id text-[13px] text-[#D4A84B]">
                {currentUser.email}
              </dd>
            </div>
            <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-4">
              <dt className="text-[11px] text-[#A9B4D6]">Assigned Role</dt>
              <dd className="mt-1 text-[14px] font-semibold capitalize text-white">
                {currentUser.role}
              </dd>
            </div>
            <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-4">
              <dt className="text-[11px] text-[#A9B4D6]">Organization</dt>
              <dd className="mt-1 text-[14px] font-semibold text-white">
                {currentUser.organization}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h3 className="font-sora text-[14px] font-medium text-white mb-3">
              Active Role Permissions
            </h3>
            <ul className="space-y-2.5">
              {permissions.map((perm) => (
                <li
                  key={perm}
                  className="flex items-start gap-2.5 text-[13px] text-[#C7D0EA]"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-[#34D399] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{perm}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Prototype Security Notice & Demo Reset */}
        <div className="flex flex-col gap-5">
          <div className="rounded-[14px] border border-[#F59E0B]/40 bg-[#111A3D] p-6">
            <div className="flex items-center gap-2.5 text-[#F59E0B]">
              <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="font-sora text-[15px] font-semibold">
                Prototype Security Scope
              </h2>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#C7D0EA]">
              This academic demonstration prototype persists fictitious data in
              browser <code className="font-mono-id text-white">localStorage</code>.
              It does not provide server-side authentication, password hashing,
              encrypted database storage, or tamper-proof audit logs.
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-[#A9B4D6]">
              A production deployment requires HTTPS, server-side authorization,
              hashed credentials, and protected relational or append-only audit
              storage.
            </p>
          </div>

          <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
            <h3 className="font-sora text-[15px] font-semibold text-white">
              Demonstration Controls
            </h3>
            <p className="mt-1.5 text-[12px] text-[#A9B4D6]">
              Restore all academic records, verification requests, users, and
              audit logs back to the preloaded demonstration baseline.
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B2552]"
            >
              <RotateCcw className="h-4 w-4 text-[#D4A84B]" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>

            {resetNotice ? (
              <p className="mt-3 text-[12px] font-medium text-[#34D399]">
                Demonstration data restored to initial defaults.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

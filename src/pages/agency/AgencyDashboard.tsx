import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileCheck2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { Modal } from '../../components/Modal';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { VerificationResultView } from '../../components/VerificationResultView';
import { useCredSure } from '../../services/credSureStore';
import type { VerificationRequest } from '../../types/credsure';

export function AgencyDashboard() {
  const { requests } = useCredSure();
  const navigate = useNavigate();
  const [inspectingRequest, setInspectingRequest] =
    useState<VerificationRequest | null>(null);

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

  const columns: DataTableColumn<VerificationRequest>[] = [
    {
      key: 'studentName',
      header: 'Student Name',
      render: (r) => (
        <span className="font-medium text-white whitespace-nowrap">
          {r.submittedStudentName}
        </span>
      ),
    },
    {
      key: 'studentId',
      header: 'Student ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] font-medium text-[#C7D0EA] whitespace-nowrap">
          {r.submittedStudentId}
        </span>
      ),
    },
    {
      key: 'institution',
      header: 'Institution',
      render: (r) => <span className="text-white">{r.submittedInstitutionName}</span>,
    },
    {
      key: 'graduationYear',
      header: 'Graduation Year',
      render: (r) => (
        <span className="tabular-nums">{r.submittedGraduationYear}</span>
      ),
    },
    {
      key: 'certificateNumber',
      header: 'Certificate Number',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#C7D0EA]">
          {r.submittedCertificateNumber}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} compact />,
    },
    {
      key: 'date',
      header: 'Date',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {new Date(r.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => setInspectingRequest(r)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#0B1433] px-3 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View Result</span>
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout title="Verification Overview">
      {/* Four Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Verification Requests"
          value={requests.length}
          valueColorClass="text-white"
          subtitle="All submitted checks"
          icon={<FileCheck2 className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Verified Records"
          value={verifiedCount}
          valueColorClass="text-[#34D399]"
          subtitle="Exact institutional match"
          icon={<CheckCircle2 className="h-4 w-4 text-[#34D399]" aria-hidden="true" />}
        />
        <StatCard
          label="Not Found"
          value={notFoundCount}
          valueColorClass="text-[#F43F5E]"
          subtitle="No matching student record"
          icon={<XCircle className="h-4 w-4 text-[#F43F5E]" aria-hidden="true" />}
        />
        <StatCard
          label="Further Institutional Verification"
          value={furtherCount}
          valueColorClass="text-[#F59E0B]"
          subtitle="Escalated to institution"
          icon={<AlertTriangle className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />}
        />
      </div>

      {/* Highlighted Quick-Action Panel */}
      <section className="mt-5 rounded-[14px] border border-[#D4A84B]/45 bg-[#111A3D] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-[#D4A84B]/50 bg-[#0B1433] text-[#D4A84B]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-sora text-[18px] font-semibold text-white">
                Verify an Educational Credential
              </h2>
              <p className="mt-1 max-w-2xl text-[13px] text-[#C7D0EA]">
                Submit academic details to check them against authenticated
                institutional records.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/agency/ocr"
              className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-[#C7D0EA] transition-colors hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
            >
              OCR Upload
            </Link>
            <button
              type="button"
              onClick={() => navigate('/agency/verify')}
              className="btn-primary-gradient rounded-[10px] px-5 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              Verify Certificate
            </button>
          </div>
        </div>
      </section>

      {/* Recent Verification History Table */}
      <section className="mt-5 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-sora text-[16px] font-medium text-white">
              Recent Verification History
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              Latest credential authentication requests and deterministic outcomes
            </p>
          </div>
          <Link
            to="/agency/history"
            className="text-[12px] font-medium text-[#D4A84B] hover:underline whitespace-nowrap shrink-0"
          >
            Full History
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={requests.slice(0, 6)}
          rowKey={(r) => r.id}
          emptyTitle="No verification requests yet"
          emptyMessage="Submit a certificate verification request to see results here."
        />
      </section>

      <Modal
        isOpen={inspectingRequest !== null}
        onClose={() => setInspectingRequest(null)}
        title={
          inspectingRequest
            ? `Verification Result — ${inspectingRequest.requestId}`
            : 'Verification Result'
        }
        maxWidthClass="max-w-4xl"
      >
        {inspectingRequest ? (
          <VerificationResultView
            request={inspectingRequest}
            onBackToDashboard={() => setInspectingRequest(null)}
            onViewHistory={() => {
              setInspectingRequest(null);
              navigate('/agency/history');
            }}
          />
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}

import React, { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { Modal } from '../../components/Modal';
import { SearchBar } from '../../components/SearchBar';
import {
  InstitutionalDecisionBadge,
  StatusBadge,
} from '../../components/StatusBadge';
import { useCredSure } from '../../services/credSureStore';
import type { VerificationRequest } from '../../types/credsure';

export function InstitutionRequestsPage() {
  const { requests } = useCredSure();
  const [search, setSearch] = useState('');
  const [selectedRequest, setSelectedRequest] =
    useState<VerificationRequest | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter(
      (r) =>
        r.requestId.toLowerCase().includes(q) ||
        r.submittedStudentName.toLowerCase().includes(q) ||
        r.submittedStudentId.toLowerCase().includes(q) ||
        r.submittedInstitutionName.toLowerCase().includes(q) ||
        r.submittedCertificateNumber.toLowerCase().includes(q)
    );
  }, [requests, search]);

  const columns: DataTableColumn<VerificationRequest>[] = [
    {
      key: 'requestId',
      header: 'Request ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#D4A84B] whitespace-nowrap">
          {r.requestId}
        </span>
      ),
    },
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
        <span className="font-mono-id text-[12px] text-[#C7D0EA] whitespace-nowrap">
          {r.submittedStudentId}
        </span>
      ),
    },
    {
      key: 'course',
      header: 'Submitted Course',
      render: (r) => <span>{r.submittedCourse}</span>,
    },
    {
      key: 'status',
      header: 'Automated Status',
      render: (r) => <StatusBadge status={r.status} compact />,
    },
    {
      key: 'review',
      header: 'Manual Review',
      render: (r) =>
        r.institutionalReview ? (
          <InstitutionalDecisionBadge
            decision={r.institutionalReview.decision}
          />
        ) : (
          <span className="text-[12px] text-[#A9B4D6]">Not Required</span>
        ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelectedRequest(r)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#0B1433] px-3 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect</span>
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Verification Requests"
      headerRight={
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search student, request ID..."
          ariaLabel="Search verification requests"
          className="w-56 sm:w-64"
        />
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-sora text-[16px] font-medium text-white">
              Incoming Agency Verification Requests
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              All credential checks evaluated against Veltech University demonstration records
            </p>
          </div>
          <span className="font-mono-id text-[12px] text-[#A9B4D6] tabular-nums">
            {filtered.length} requests
          </span>
        </div>

        <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />
      </div>

      <Modal
        isOpen={selectedRequest !== null}
        onClose={() => setSelectedRequest(null)}
        title={
          selectedRequest
            ? `Verification Request — ${selectedRequest.requestId}`
            : 'Request Details'
        }
        subtitle={
          selectedRequest
            ? `Submitted by ${selectedRequest.submittedByName} on ${new Date(
                selectedRequest.createdAt
              ).toLocaleString()}`
            : undefined
        }
      >
        {selectedRequest ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={selectedRequest.status} />
              {selectedRequest.matchedUcid ? (
                <span className="font-mono-id text-[13px] font-semibold text-[#D4A84B]">
                  {selectedRequest.matchedUcid}
                </span>
              ) : null}
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <dt className="text-[11px] text-[#A9B4D6]">Student Name</dt>
                <dd className="mt-1 text-[13px] font-medium text-white">
                  {selectedRequest.submittedStudentName}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <dt className="text-[11px] text-[#A9B4D6]">Student ID</dt>
                <dd className="mt-1 font-mono-id text-[13px] text-white">
                  {selectedRequest.submittedStudentId}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <dt className="text-[11px] text-[#A9B4D6]">Institution</dt>
                <dd className="mt-1 text-[13px] text-white">
                  {selectedRequest.submittedInstitutionName} (Demonstration Institution)
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <dt className="text-[11px] text-[#A9B4D6]">Submitted Course</dt>
                <dd className="mt-1 text-[13px] text-white">
                  {selectedRequest.submittedCourse}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <dt className="text-[11px] text-[#A9B4D6]">Graduation Year</dt>
                <dd className="mt-1 text-[13px] text-white tabular-nums">
                  {selectedRequest.submittedGraduationYear}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <dt className="text-[11px] text-[#A9B4D6]">Certificate Number</dt>
                <dd className="mt-1 font-mono-id text-[13px] text-white">
                  {selectedRequest.submittedCertificateNumber}
                </dd>
              </div>
              {selectedRequest.matchedFacultyReference ? (
                <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3 sm:col-span-2">
                  <dt className="text-[11px] text-[#A9B4D6]">Faculty Reference</dt>
                  <dd className="mt-1 text-[13px] text-white">
                    {selectedRequest.matchedFacultyReference}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}

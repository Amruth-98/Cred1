import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Eye, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { Modal } from '../../components/Modal';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { VerificationResultView } from '../../components/VerificationResultView';
import { useCredSure } from '../../services/credSureStore';
import { downloadVerificationReport } from '../../services/reportService';
import type { VerificationRequest, VerificationStatus } from '../../types/credsure';

export function VerificationHistoryPage() {
  const { requests } = useCredSure();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>(
    'all'
  );
  const [selectedRequest, setSelectedRequest] =
    useState<VerificationRequest | null>(null);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.requestId.toLowerCase().includes(q) ||
        r.submittedStudentName.toLowerCase().includes(q) ||
        r.submittedStudentId.toLowerCase().includes(q) ||
        r.submittedInstitutionName.toLowerCase().includes(q) ||
        r.submittedCourse.toLowerCase().includes(q) ||
        r.submittedCertificateNumber.toLowerCase().includes(q)
      );
    });
  }, [requests, search, statusFilter]);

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
        <span className="font-mono-id text-[12px] font-medium text-[#C7D0EA] whitespace-nowrap">
          {r.submittedStudentId}
        </span>
      ),
    },
    {
      key: 'institution',
      header: 'Institution',
      render: (r) => <span>{r.submittedInstitutionName}</span>,
    },
    {
      key: 'year',
      header: 'Year',
      render: (r) => (
        <span className="tabular-nums">{r.submittedGraduationYear}</span>
      ),
    },
    {
      key: 'certNumber',
      header: 'Certificate Number',
      render: (r) => (
        <span className="font-mono-id text-[12px]">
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
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedRequest(r)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Result</span>
          </button>
          <button
            type="button"
            onClick={() => downloadVerificationReport(r)}
            aria-label={`Download report for ${r.requestId}`}
            className="inline-flex items-center gap-1 rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] font-medium text-[#D4A84B] hover:bg-[#1B2552] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Report</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Verification History"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('/agency/verify')}
          className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>New Verification</span>
        </button>
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26336B] pb-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search request ID, student ID, institution..."
              ariaLabel="Search verification history"
              className="w-64 sm:w-80"
            />

            <select
              aria-label="Filter by verification status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | VerificationStatus)
              }
              className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3 py-2 text-[12px] text-white outline-none focus:border-[#D4A84B]"
            >
              <option value="all">All Statuses</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="NOT FOUND">NOT FOUND</option>
              <option value="REQUIRES FURTHER INSTITUTIONAL VERIFICATION">
                REQUIRES FURTHER INSTITUTIONAL VERIFICATION
              </option>
            </select>
          </div>

          <span className="font-mono-id text-[12px] text-[#A9B4D6] tabular-nums">
            {filteredRequests.length} requests
          </span>
        </div>

        <DataTable
          columns={columns}
          data={filteredRequests}
          rowKey={(r) => r.id}
        />
      </div>

      <Modal
        isOpen={selectedRequest !== null}
        onClose={() => setSelectedRequest(null)}
        title={
          selectedRequest
            ? `Verification Result — ${selectedRequest.requestId}`
            : 'Verification Result'
        }
        maxWidthClass="max-w-4xl"
      >
        {selectedRequest ? (
          <VerificationResultView
            request={selectedRequest}
            onBackToDashboard={() => {
              setSelectedRequest(null);
              navigate('/agency');
            }}
            onViewHistory={() => setSelectedRequest(null)}
          />
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}

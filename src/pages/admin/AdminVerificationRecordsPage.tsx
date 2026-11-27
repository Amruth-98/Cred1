import React, { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import {
  InstitutionalDecisionBadge,
  StatusBadge,
} from '../../components/StatusBadge';
import { useCredSure } from '../../services/credSureStore';
import type { AcademicRecord, VerificationRequest } from '../../types/credsure';

export function AdminVerificationRecordsPage() {
  const { records, requests } = useCredSure();
  const [activeTab, setActiveTab] = useState<'requests' | 'records'>('requests');
  const [search, setSearch] = useState('');

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter(
      (r) =>
        r.requestId.toLowerCase().includes(q) ||
        r.submittedStudentName.toLowerCase().includes(q) ||
        r.submittedStudentId.toLowerCase().includes(q) ||
        r.submittedInstitutionName.toLowerCase().includes(q) ||
        r.submittedCertificateNumber.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [requests, search]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.studentId.toLowerCase().includes(q) ||
        r.institutionName.toLowerCase().includes(q) ||
        r.course.toLowerCase().includes(q) ||
        r.ucid.toLowerCase().includes(q) ||
        r.certificateNumber.toLowerCase().includes(q) ||
        r.facultyReference.toLowerCase().includes(q)
    );
  }, [records, search]);

  const requestColumns: DataTableColumn<VerificationRequest>[] = [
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
      header: 'Institutional Review',
      render: (r) =>
        r.institutionalReview ? (
          <InstitutionalDecisionBadge
            decision={r.institutionalReview.decision}
          />
        ) : (
          <span className="text-[12px] text-[#A9B4D6]">—</span>
        ),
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
  ];

  const recordColumns: DataTableColumn<AcademicRecord>[] = [
    {
      key: 'ucid',
      header: 'Unique Certificate ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#D4A84B] whitespace-nowrap">
          {r.ucid}
        </span>
      ),
    },
    {
      key: 'studentName',
      header: 'Student Name',
      render: (r) => (
        <span className="font-medium text-white whitespace-nowrap">
          {r.studentName}
        </span>
      ),
    },
    {
      key: 'studentId',
      header: 'Student ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#C7D0EA] whitespace-nowrap">
          {r.studentId}
        </span>
      ),
    },
    {
      key: 'course',
      header: 'Course',
      render: (r) => <span>{r.course}</span>,
    },
    {
      key: 'year',
      header: 'Year',
      render: (r) => <span className="tabular-nums">{r.graduationYear}</span>,
    },
    {
      key: 'cert',
      header: 'Certificate Number',
      render: (r) => (
        <span className="font-mono-id text-[12px] whitespace-nowrap">
          {r.certificateNumber}
        </span>
      ),
    },
    {
      key: 'facultyReference',
      header: 'Faculty Reference',
      render: (r) => (
        <span className="text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {r.facultyReference.replace(/\s*\(Demo Assignment\)\s*/i, '')}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Verification Records"
      headerRight={
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search records or requests..."
          ariaLabel="Search verification records"
          className="w-56 sm:w-72"
        />
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26336B] pb-4 mb-4">
          <div className="inline-flex rounded-[10px] border border-[#26336B] bg-[#0B1433] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('requests')}
              className={`rounded-lg px-3.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                activeTab === 'requests'
                  ? 'bg-[#1B2552] text-white'
                  : 'text-[#A9B4D6] hover:text-white'
              }`}
            >
              Verification Requests ({filteredRequests.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`rounded-lg px-3.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                activeTab === 'records'
                  ? 'bg-[#1B2552] text-white'
                  : 'text-[#A9B4D6] hover:text-white'
              }`}
            >
              Stored Academic Records ({filteredRecords.length})
            </button>
          </div>
          <span className="text-[12px] text-[#A9B4D6]">
            Read-only system oversight view
          </span>
        </div>

        {activeTab === 'requests' ? (
          <DataTable
            columns={requestColumns}
            data={filteredRequests}
            rowKey={(r) => r.id}
          />
        ) : (
          <DataTable
            columns={recordColumns}
            data={filteredRecords}
            rowKey={(r) => r.id}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

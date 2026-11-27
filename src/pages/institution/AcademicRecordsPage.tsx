import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Edit3, Eye, FilePlus2, Printer } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { FormInput } from '../../components/FormInput';
import { Modal } from '../../components/Modal';
import { SearchBar } from '../../components/SearchBar';
import { useCredSure } from '../../services/credSureStore';
import {
  downloadAcademicRecordCertificate,
  printVerificationResult,
} from '../../services/reportService';
import { validateVerificationInput } from '../../services/verificationEngine';
import type {
  AcademicRecord,
  AcademicRecordStatus,
  VerificationInput,
} from '../../types/credsure';

interface RecordEditFormState extends VerificationInput {
  facultyReference: string;
  recordStatus: AcademicRecordStatus;
}

export function AcademicRecordsPage() {
  const { records, faculty, updateAcademicRecord } = useCredSure();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [detailRecord, setDetailRecord] = useState<AcademicRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<AcademicRecord | null>(null);

  const [formState, setFormState] = useState<RecordEditFormState>({
    studentName: '',
    studentId: '',
    institutionName: '',
    course: '',
    graduationYear: '',
    certificateNumber: '',
    facultyReference: 'Dr. Rajashekaran (Demo Assignment)',
    recordStatus: 'Graduated',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof VerificationInput, string>>
  >({});

  const availableYears = useMemo(() => {
    return Array.from(new Set(records.map((r) => r.graduationYear))).sort(
      (a, b) => b.localeCompare(a)
    );
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (yearFilter !== 'all' && r.graduationYear !== yearFilter) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.studentId.toLowerCase().includes(q) ||
        r.institutionName.toLowerCase().includes(q) ||
        r.course.toLowerCase().includes(q) ||
        r.certificateNumber.toLowerCase().includes(q) ||
        r.ucid.toLowerCase().includes(q) ||
        r.facultyReference.toLowerCase().includes(q)
      );
    });
  }, [records, search, yearFilter]);

  const openEditModal = (record: AcademicRecord) => {
    setEditingRecord(record);
    setFormState({
      studentName: record.studentName,
      studentId: record.studentId,
      institutionName: record.institutionName,
      course: record.course,
      graduationYear: record.graduationYear,
      certificateNumber: record.certificateNumber,
      facultyReference: record.facultyReference,
      recordStatus: record.recordStatus,
    });
    setErrors({});
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    const validation = validateVerificationInput(formState);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    updateAcademicRecord(editingRecord.id, formState);
    setEditingRecord(null);
  };

  const columns: DataTableColumn<AcademicRecord>[] = [
    {
      key: 'studentName',
      header: 'Student',
      render: (r) => (
        <div>
          <div className="font-medium text-white whitespace-nowrap">
            {r.studentName}
          </div>
          <div className="font-mono-id text-[11px] text-[#A9B4D6] whitespace-nowrap">
            {r.studentId}
          </div>
        </div>
      ),
    },
    {
      key: 'course',
      header: 'Course',
      render: (r) => (
        <span className="block max-w-[220px] text-[#C7D0EA] leading-snug">
          {r.course}
        </span>
      ),
    },
    {
      key: 'graduationYear',
      header: 'Year',
      render: (r) => <span className="tabular-nums">{r.graduationYear}</span>,
    },
    {
      key: 'certificateNumber',
      header: 'Certificate No.',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#C7D0EA] whitespace-nowrap">
          {r.certificateNumber}
        </span>
      ),
    },
    {
      key: 'ucid',
      header: 'UCID',
      render: (r) => (
        <span className="font-mono-id text-[12px] font-semibold text-[#D4A84B] whitespace-nowrap">
          {r.ucid}
        </span>
      ),
    },
    {
      key: 'facultyReference',
      header: 'Faculty',
      render: (r) => (
        <span className="text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {r.facultyReference.replace(/\s*\(Demo Assignment\)\s*/i, '')}
        </span>
      ),
    },
    {
      key: 'recordStatus',
      header: 'Status',
      render: (r) => (
        <span
          className={`inline-flex rounded-lg border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
            r.recordStatus === 'Graduated'
              ? 'border-[#34D399]/30 bg-[#34D399]/12 text-[#34D399]'
              : r.recordStatus === 'Pending'
                ? 'border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#F59E0B]'
                : 'border-[#F43F5E]/30 bg-[#F43F5E]/12 text-[#F43F5E]'
          }`}
        >
          {r.recordStatus}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDetailRecord(r)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Details</span>
          </button>
          <button
            type="button"
            onClick={() => openEditModal(r)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] font-medium text-[#D4A84B] hover:bg-[#1B2552] whitespace-nowrap"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Academic Records"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('/institution/add-record')}
          className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>Add Record</span>
        </button>
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26336B] pb-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search student name, ID, certificate, UCID..."
              ariaLabel="Search academic records"
              className="w-64 sm:w-80"
            />
            <div className="flex items-center gap-2">
              <label
                htmlFor="grad-year-filter"
                className="text-[12px] text-[#A9B4D6] whitespace-nowrap"
              >
                Graduation Year:
              </label>
              <select
                id="grad-year-filter"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3 py-2 text-[12px] text-white outline-none focus:border-[#D4A84B]"
              >
                <option value="all">All Years</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <span className="font-mono-id text-[12px] text-[#A9B4D6] tabular-nums">
            {filteredRecords.length} records
          </span>
        </div>

        <DataTable
          columns={columns}
          data={filteredRecords}
          rowKey={(r) => r.id}
          emptyTitle="No academic records found"
          emptyMessage="Adjust your search query or add a new authenticated academic record."
          emptyAction={
            <button
              type="button"
              onClick={() => navigate('/institution/add-record')}
              className="btn-primary-gradient rounded-[10px] px-4 py-2 text-[13px] font-medium text-white"
            >
              Add New Record
            </button>
          }
        />
      </div>

      {/* Record / Certificate Details Modal */}
      <Modal
        isOpen={detailRecord !== null}
        onClose={() => setDetailRecord(null)}
        title="Academic Certificate Record"
        subtitle={
          detailRecord
            ? `${detailRecord.institutionName} (Demonstration Institution) · ${detailRecord.ucid}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {detailRecord ? (
          <div className="flex flex-col gap-4 print-surface">
            <div
              role="note"
              className="rounded-[10px] border border-[#D4A84B]/45 bg-[#D4A84B]/10 px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#D4A84B]"
            >
              DEMO CERTIFICATE RECORD – NOT AN OFFICIAL UNIVERSITY DOCUMENT
            </div>

            <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5 sm:col-span-2">
                <dt className="text-[11px] text-[#A9B4D6]">Institution</dt>
                <dd className="mt-1 font-sora text-[14px] font-semibold text-white">
                  {detailRecord.institutionName} (Demonstration Institution)
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Student Name</dt>
                <dd className="mt-1 text-[13px] font-medium text-white">
                  {detailRecord.studentName}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Student ID</dt>
                <dd className="mt-1 font-mono-id text-[13px] text-white">
                  {detailRecord.studentId}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Course</dt>
                <dd className="mt-1 text-[13px] text-white">
                  {detailRecord.course}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Graduation Year</dt>
                <dd className="mt-1 text-[13px] text-white tabular-nums">
                  {detailRecord.graduationYear}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Certificate Number</dt>
                <dd className="mt-1 font-mono-id text-[13px] text-white">
                  {detailRecord.certificateNumber}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Unique Certificate ID</dt>
                <dd className="mt-1 font-mono-id text-[14px] font-semibold text-[#D4A84B]">
                  {detailRecord.ucid}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Record Status</dt>
                <dd className="mt-1 text-[13px] font-semibold text-[#34D399]">
                  {detailRecord.recordStatus}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <dt className="text-[11px] text-[#A9B4D6]">Faculty Reference</dt>
                <dd className="mt-1 text-[13px] text-white">
                  {detailRecord.facultyReference}
                </dd>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5 sm:col-span-2">
                <dt className="text-[11px] text-[#A9B4D6]">Date of Record Creation</dt>
                <dd className="mt-1 text-[12px] text-[#C7D0EA]">
                  {new Date(detailRecord.createdAt).toLocaleString()} · Source:{' '}
                  {detailRecord.sourceType} · Created by {detailRecord.createdBy}
                </dd>
              </div>
            </dl>

            <div className="no-print flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={printVerificationResult}
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1B2552]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Record</span>
              </button>
              <button
                type="button"
                onClick={() => downloadAcademicRecordCertificate(detailRecord)}
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Certificate Record</span>
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Edit Record Modal */}
      <Modal
        isOpen={editingRecord !== null}
        onClose={() => setEditingRecord(null)}
        title="Edit Academic Record"
        subtitle={
          editingRecord
            ? `Updating ${editingRecord.ucid} will automatically generate an audit log`
            : undefined
        }
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="Student Name"
              value={formState.studentName}
              onChange={(e) =>
                setFormState((s) => ({ ...s, studentName: e.target.value }))
              }
              error={errors.studentName}
              required
            />
            <FormInput
              label="Student ID"
              value={formState.studentId}
              onChange={(e) =>
                setFormState((s) => ({ ...s, studentId: e.target.value }))
              }
              error={errors.studentId}
              required
            />
          </div>

          <FormInput
            label="Institution Name"
            value={formState.institutionName}
            onChange={(e) =>
              setFormState((s) => ({ ...s, institutionName: e.target.value }))
            }
            error={errors.institutionName}
            required
          />
          <FormInput
            label="Course"
            value={formState.course}
            onChange={(e) =>
              setFormState((s) => ({ ...s, course: e.target.value }))
            }
            error={errors.course}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="Graduation Year"
              value={formState.graduationYear}
              onChange={(e) =>
                setFormState((s) => ({ ...s, graduationYear: e.target.value }))
              }
              error={errors.graduationYear}
              required
            />
            <FormInput
              label="Certificate Number"
              value={formState.certificateNumber}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  certificateNumber: e.target.value,
                }))
              }
              error={errors.certificateNumber}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-faculty-reference"
                className="text-[12px] font-medium text-[#C7D0EA]"
              >
                Faculty Reference (Demo)
              </label>
              <select
                id="edit-faculty-reference"
                value={formState.facultyReference}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    facultyReference: e.target.value,
                  }))
                }
                className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#D4A84B]"
              >
                {faculty.map((f) => {
                  const val = `${f.name} (Demo Assignment)`;
                  return (
                    <option key={f.id} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-record-status"
                className="text-[12px] font-medium text-[#C7D0EA]"
              >
                Record Status
              </label>
              <select
                id="edit-record-status"
                value={formState.recordStatus}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    recordStatus: e.target.value as AcademicRecordStatus,
                  }))
                }
                className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#D4A84B]"
              >
                <option value="Graduated">Graduated</option>
                <option value="Pending">Pending</option>
                <option value="Revoked">Revoked</option>
              </select>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingRecord(null)}
              className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2 text-[13px] font-medium text-[#C7D0EA] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-gradient rounded-[10px] px-4 py-2 text-[13px] font-medium text-white"
            >
              Save Record Changes
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

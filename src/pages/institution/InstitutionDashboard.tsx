import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { StatCard } from '../../components/StatCard';
import {
  InstitutionalDecisionBadge,
  StatusBadge,
} from '../../components/StatusBadge';
import { useCredSure } from '../../services/credSureStore';
import type { AcademicRecord } from '../../types/credsure';

export function InstitutionDashboard() {
  const { records, requests, faculty } = useCredSure();
  const navigate = useNavigate();

  const totalStudentsCount = useMemo(
    () => new Set(records.map((r) => r.studentId.trim().toLowerCase())).size,
    [records]
  );

  const graduatedStudentsCount = useMemo(
    () => records.filter((r) => r.recordStatus === 'Graduated').length,
    [records]
  );

  const escalatedRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.status === 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION'
      ),
    [requests]
  );

  const pendingReviews = useMemo(
    () =>
      escalatedRequests.filter(
        (r) =>
          !r.institutionalReview ||
          r.institutionalReview.decision === 'PENDING'
      ),
    [escalatedRequests]
  );

  const facultyOverview = useMemo(
    () =>
      faculty.map((member) => {
        const assignedCount = requests.filter((req) => {
          const matchedRef = (req.matchedFacultyReference || '').toLowerCase();
          const assigned = (
            req.institutionalReview?.assignedFaculty || ''
          ).toLowerCase();
          const nameLower = member.name.toLowerCase();
          return matchedRef.includes(nameLower) || assigned.includes(nameLower);
        }).length;
        return {
          ...member,
          assignedCount,
        };
      }),
    [faculty, requests]
  );

  const recordColumns: DataTableColumn<AcademicRecord>[] = [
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
        <span className="block max-w-[230px] text-[#C7D0EA] leading-snug">
          {r.course}
        </span>
      ),
    },
    {
      key: 'graduationYear',
      header: 'Year',
      render: (r) => (
        <span className="tabular-nums whitespace-nowrap">{r.graduationYear}</span>
      ),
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
      header: 'Faculty Reference',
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
      key: 'action',
      header: 'Action',
      align: 'right',
      render: () => (
        <Link
          to="/institution/records"
          className="rounded-lg border border-[#26336B] bg-[#0B1433] px-3 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
        >
          Manage
        </Link>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Institution Overview"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('/institution/add-record')}
          className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>Add New Academic Record</span>
        </button>
      }
    >
      {/* Five Institutional Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total Students"
          value={totalStudentsCount}
          valueColorClass="text-white"
          subtitle="Veltech University (Demo)"
          icon={<Users className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Total Academic Records"
          value={records.length}
          valueColorClass="text-[#67E8F9]"
          subtitle="Authenticated UCID registry"
          icon={<FolderKanban className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />}
        />
        <StatCard
          label="Graduated Students"
          value={graduatedStudentsCount}
          valueColorClass="text-[#34D399]"
          subtitle="Award Year 2025 cohort"
          icon={<Award className="h-4 w-4 text-[#34D399]" aria-hidden="true" />}
        />
        <StatCard
          label="Pending Verification Requests"
          value={pendingReviews.length}
          valueColorClass="text-[#F59E0B]"
          subtitle="Referred for manual review"
          icon={<AlertTriangle className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />}
        />
        <StatCard
          label="Faculty Members"
          value={faculty.length}
          valueColorClass="text-[#D4A84B]"
          subtitle="Demonstration reviewers"
          icon={<GraduationCap className="h-4 w-4 text-[#D4A84B]" aria-hidden="true" />}
        />
      </div>

      {/* Main Sections */}
      <div className="mt-5 flex flex-col gap-5">
        {/* Recent Academic Records Table */}
        <section className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-sora text-[16px] font-medium text-white">
                Recent Academic Records — Veltech University
              </h2>
              <p className="text-[12px] text-[#A9B4D6]">
                Demonstration educational records with sequential VTU certificate numbers and Unique Certificate IDs
              </p>
            </div>
            <Link
              to="/institution/records"
              className="text-[12px] font-medium text-[#D4A84B] hover:underline whitespace-nowrap shrink-0"
            >
              View All Records
            </Link>
          </div>

          <DataTable
            columns={recordColumns}
            data={records.slice(0, 6)}
            rowKey={(r) => r.id}
            emptyTitle="No academic records yet"
            emptyMessage="Add your first authenticated academic record to begin verification."
          />
        </section>

        {/* Bottom Grid: Pending Verification & Faculty Directory */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Pending Verification Section */}
          <section className="xl:col-span-7 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-sora text-[16px] font-medium text-white">
                    Pending Verification
                  </h2>
                  <p className="text-[12px] text-[#A9B4D6]">
                    Requests requiring further institutional verification
                  </p>
                </div>
                <Link
                  to="/institution/further-verification"
                  className="text-[12px] font-medium text-[#D4A84B] hover:underline whitespace-nowrap shrink-0"
                >
                  Review Queue
                </Link>
              </div>

              {pendingReviews.length === 0 ? (
                <div className="rounded-[12px] border border-[#26336B]/70 bg-[#0B1433]/70 p-6 text-center">
                  <p className="font-sora text-[14px] font-medium text-white">
                    No pending institutional reviews
                  </p>
                  <p className="mt-1 text-[12px] text-[#A9B4D6]">
                    Escalated verification discrepancies will appear here for manual confirmation.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {pendingReviews.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-[12px] border border-[#26336B] bg-[#0B1433] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-id text-[12px] font-semibold text-[#D4A84B]">
                            {req.requestId}
                          </span>
                          <InstitutionalDecisionBadge decision="PENDING" />
                        </div>
                        <div className="mt-2 text-[13px] font-medium text-white">
                          {req.submittedStudentName} ·{' '}
                          <span className="font-mono-id text-[#C7D0EA]">
                            {req.submittedStudentId}
                          </span>
                        </div>
                        <div className="mt-1 text-[12px] text-[#A9B4D6]">
                          Submitted Course: {req.submittedCourse}
                        </div>
                        {req.institutionalReview?.assignedFaculty ? (
                          <div className="mt-1 text-[11px] text-[#D4A84B]">
                            Assigned Reviewer: {req.institutionalReview.assignedFaculty} (Demo)
                          </div>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <StatusBadge status={req.status} compact />
                        <Link
                          to="/institution/further-verification"
                          className="rounded-lg border border-[#26336B] bg-[#111A3D] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1B2552] whitespace-nowrap"
                        >
                          Review Discrepancy
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-[#26336B] pt-4 flex items-center justify-between">
              <span className="text-[12px] text-[#A9B4D6]">
                Quick Record Action
              </span>
              <button
                type="button"
                onClick={() => navigate('/institution/add-record')}
                className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2 text-[12px] font-medium text-[#D4A84B] hover:bg-[#1B2552]"
              >
                Add New Academic Record
              </button>
            </div>
          </section>

          {/* Faculty Directory Summary Panel */}
          <section className="xl:col-span-5 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-sora text-[16px] font-medium text-white">
                    Faculty Directory (Demonstration)
                  </h2>
                  <p className="text-[12px] text-[#A9B4D6]">
                    Veltech University demonstration faculty reviewers
                  </p>
                </div>
                <Link
                  to="/institution/faculty"
                  className="text-[12px] font-medium text-[#D4A84B] hover:underline whitespace-nowrap shrink-0"
                >
                  Open Directory
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {facultyOverview.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-[12px] border border-[#26336B] bg-[#0B1433] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[13px] text-white truncate">
                        {member.name}
                      </div>
                      <div className="text-[11px] text-[#A9B4D6] truncate">
                        {member.designation} · {member.institution}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-sora text-[14px] font-bold text-[#D4A84B] tabular-nums">
                        {member.assignedCount}
                      </div>
                      <div className="text-[10px] text-[#A9B4D6]">
                        Assigned Req.
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 border-t border-[#26336B] pt-4 text-[11px] text-[#A9B4D6]">
              Demonstration entries only — no official departments or assignments implied.
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}

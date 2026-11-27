import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Info } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { SearchBar } from '../../components/SearchBar';
import { useCredSure } from '../../services/credSureStore';
import type { FacultyMember } from '../../types/credsure';

interface FacultyDirectoryRow extends FacultyMember {
  assignedVerificationRequests: number;
}

export function FacultyDirectoryPage() {
  const { faculty, requests } = useCredSure();
  const [search, setSearch] = useState('');

  const facultyRows = useMemo<FacultyDirectoryRow[]>(() => {
    const q = search.trim().toLowerCase();
    return faculty
      .map((member) => {
        const assignedCount = requests.filter((req) => {
          const matchedRef = (req.matchedFacultyReference || '').toLowerCase();
          const assigned = (req.institutionalReview?.assignedFaculty || '').toLowerCase();
          const memberLower = member.name.toLowerCase();
          return (
            matchedRef.includes(memberLower) || assigned.includes(memberLower)
          );
        }).length;

        return {
          ...member,
          assignedVerificationRequests: assignedCount,
        };
      })
      .filter((row) => {
        if (!q) return true;
        return (
          row.name.toLowerCase().includes(q) ||
          row.designation.toLowerCase().includes(q) ||
          row.institution.toLowerCase().includes(q) ||
          row.status.toLowerCase().includes(q)
        );
      });
  }, [faculty, requests, search]);

  const columns: DataTableColumn<FacultyDirectoryRow>[] = [
    {
      key: 'name',
      header: 'Faculty Name',
      render: (f) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#26336B] bg-[#0B1433] text-[#D4A84B]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-medium text-white whitespace-nowrap">{f.name}</div>
            <div className="text-[11px] text-[#A9B4D6]">Demonstration Entry</div>
          </div>
        </div>
      ),
    },
    {
      key: 'designation',
      header: 'Designation',
      render: (f) => <span className="text-[#C7D0EA]">{f.designation}</span>,
    },
    {
      key: 'institution',
      header: 'Institution',
      render: (f) => <span className="text-white">{f.institution}</span>,
    },
    {
      key: 'assignedRequests',
      header: 'Assigned Verification Requests',
      align: 'right',
      render: (f) => (
        <span className="font-sora text-[14px] font-semibold text-[#D4A84B] tabular-nums">
          {f.assignedVerificationRequests}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (f) => (
        <span
          className={`inline-flex rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
            f.status === 'Active'
              ? 'border-[#34D399]/30 bg-[#34D399]/12 text-[#34D399]'
              : 'border-[#F43F5E]/30 bg-[#F43F5E]/12 text-[#F43F5E]'
          }`}
        >
          {f.status} (Demo)
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Faculty Directory"
      headerRight={
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search faculty directory..."
          ariaLabel="Search faculty directory"
          className="w-56 sm:w-64"
        />
      }
    >
      <div className="flex flex-col gap-5">
        <div
          role="note"
          className="flex items-start gap-3 rounded-[14px] border border-[#D4A84B]/35 bg-[#D4A84B]/10 px-4 py-3.5 text-[12px] text-[#C7D0EA]"
        >
          <Info className="h-4 w-4 text-[#D4A84B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-semibold text-[#D4A84B]">
              Demonstration Directory Notice:
            </span>{' '}
            All faculty entries below are fictitious demonstration entries created for
            Veltech University prototype testing and do not represent official
            departments, contact details, or institutional assignments.
          </div>
        </div>

        <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#26336B] pb-4">
            <div>
              <h2 className="font-sora text-[16px] font-medium text-white">
                Institutional Faculty Directory (Demonstration Entries)
              </h2>
              <p className="text-[12px] text-[#A9B4D6]">
                Faculty reviewers referenced across Veltech University demonstration records and verification checks
              </p>
            </div>
            <Link
              to="/institution/further-verification"
              className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2 text-[12px] font-medium text-[#D4A84B] hover:bg-[#1B2552] whitespace-nowrap"
            >
              Review Escalated Requests
            </Link>
          </div>

          <DataTable
            columns={columns}
            data={facultyRows}
            rowKey={(f) => f.id}
            emptyTitle="No matching faculty entries"
            emptyMessage="Clear the search filter to view all demonstration faculty reviewers."
          />
        </div>
      </div>
    </DashboardLayout>
  );
}

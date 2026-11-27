import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { Modal } from '../../components/Modal';
import {
  InstitutionalDecisionBadge,
  StatusBadge,
} from '../../components/StatusBadge';
import { useCredSure } from '../../services/credSureStore';
import type { VerificationRequest } from '../../types/credsure';

export function FurtherVerificationPage() {
  const { requests, submitInstitutionalReview } = useCredSure();
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );
  const [remarks, setRemarks] = useState('');
  const [decisionError, setDecisionError] = useState('');

  const escalatedRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.status === 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION'
      ),
    [requests]
  );

  const selectedRequest = useMemo(
    () =>
      selectedRequestId
        ? escalatedRequests.find((r) => r.id === selectedRequestId) ?? null
        : null,
    [escalatedRequests, selectedRequestId]
  );

  const openReviewModal = (req: VerificationRequest) => {
    setSelectedRequestId(req.id);
    setRemarks(req.institutionalReview?.remarks || '');
    setDecisionError('');
  };

  const handleDecision = (decision: 'CONFIRMED' | 'NOT_CONFIRMED') => {
    if (!selectedRequest) return;
    if (!remarks.trim()) {
      setDecisionError(
        'Please enter institutional verification remarks before submitting your decision.'
      );
      return;
    }
    submitInstitutionalReview(selectedRequest.id, decision, remarks);
    setSelectedRequestId(null);
    setRemarks('');
    setDecisionError('');
  };

  const columns: DataTableColumn<VerificationRequest>[] = [
    {
      key: 'requestId',
      header: 'Request ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] font-semibold text-[#D4A84B]">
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
      key: 'faculty',
      header: 'Assigned Faculty',
      render: (r) => (
        <span className="text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {r.institutionalReview?.assignedFaculty || 'Dr. Rajashekaran'}
        </span>
      ),
    },
    {
      key: 'mismatches',
      header: 'Mismatched Fields',
      render: (r) => {
        const mismatched = (r.comparisons || [])
          .filter((c) => !c.matches)
          .map((c) => c.field);
        return (
          <span className="text-[12px] font-medium text-[#F59E0B]">
            {mismatched.length > 0 ? mismatched.join(', ') : 'See details'}
          </span>
        );
      },
    },
    {
      key: 'automatedStatus',
      header: 'Automated Status',
      render: (r) => <StatusBadge status={r.status} compact />,
    },
    {
      key: 'manualDecision',
      header: 'Manual Review',
      render: (r) => (
        <InstitutionalDecisionBadge
          decision={r.institutionalReview?.decision || 'PENDING'}
        />
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => openReviewModal(r)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#0B1433] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1B2552] whitespace-nowrap"
        >
          <ClipboardCheck className="h-3.5 w-3.5 text-[#D4A84B]" aria-hidden="true" />
          <span>
            {r.institutionalReview &&
            r.institutionalReview.decision !== 'PENDING'
              ? 'View / Update Review'
              : 'Review Request'}
          </span>
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout title="Further Institutional Verification">
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#26336B] pb-4">
          <div>
            <h2 className="font-sora text-[16px] font-medium text-white">
              Escalated Credential Discrepancies
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              Requests flagged as REQUIRES FURTHER INSTITUTIONAL VERIFICATION.
              Manual institutional decisions are recorded separately and never
              overwrite the automated result.
            </p>
          </div>
          <span className="font-mono-id text-[12px] text-[#F59E0B] tabular-nums">
            {escalatedRequests.length} escalated
          </span>
        </div>

        <DataTable
          columns={columns}
          data={escalatedRequests}
          rowKey={(r) => r.id}
          emptyTitle="No further verification requests"
          emptyMessage="All submitted requests matched or had no escalated discrepancies."
        />
      </div>

      {/* Institutional Review Modal */}
      <Modal
        isOpen={selectedRequest !== null}
        onClose={() => setSelectedRequestId(null)}
        title={
          selectedRequest
            ? `Institutional Review — ${selectedRequest.requestId}`
            : 'Institutional Review'
        }
        subtitle="Compare submitted values against stored institutional record"
        maxWidthClass="max-w-3xl"
      >
        {selectedRequest ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-3">
              <div>
                <div className="text-[11px] text-[#A9B4D6]">
                  Preserved Automated Status
                </div>
                <div className="mt-1">
                  <StatusBadge status={selectedRequest.status} />
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#A9B4D6]">
                  Separate Manual Decision
                </div>
                <div className="mt-1">
                  <InstitutionalDecisionBadge
                    decision={
                      selectedRequest.institutionalReview?.decision || 'PENDING'
                    }
                  />
                </div>
              </div>
            </div>

            {/* Identity Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <div className="text-[11px] text-[#A9B4D6]">Student Name</div>
                <div className="mt-1 text-[13px] font-medium text-white">
                  {selectedRequest.submittedStudentName}
                </div>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <div className="text-[11px] text-[#A9B4D6]">Student ID</div>
                <div className="mt-1 font-mono-id text-[13px] text-white">
                  {selectedRequest.submittedStudentId}
                </div>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <div className="text-[11px] text-[#A9B4D6]">
                  Matched Record UCID
                </div>
                <div className="mt-1 font-mono-id text-[13px] text-[#D4A84B]">
                  {selectedRequest.matchedUcid || '—'}
                </div>
              </div>
              <div className="rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3">
                <div className="text-[11px] text-[#A9B4D6]">
                  Faculty Reference
                </div>
                <div className="mt-1 text-[13px] text-white">
                  {selectedRequest.institutionalReview?.assignedFaculty ||
                    selectedRequest.matchedFacultyReference ||
                    'Dr. Rajashekaran (Demo)'}
                </div>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto rounded-[10px] border border-[#26336B]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#26336B] bg-[#0B1433] text-[11px] font-semibold uppercase tracking-wider text-[#A9B4D6]">
                    <th className="py-2.5 px-3">Field</th>
                    <th className="py-2.5 px-3">Submitted Value</th>
                    <th className="py-2.5 px-3">Stored Record Value</th>
                    <th className="py-2.5 px-3">Comparison</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26336B]/60">
                  {(selectedRequest.comparisons || []).map((cmp) => (
                    <tr
                      key={cmp.field}
                      className={cmp.matches ? '' : 'bg-[#F59E0B]/12'}
                    >
                      <td
                        className={`py-3 px-3 font-medium ${
                          cmp.matches ? 'text-white' : 'text-[#F59E0B]'
                        }`}
                      >
                        {cmp.field}
                      </td>
                      <td
                        className={`py-3 px-3 ${
                          cmp.matches
                            ? 'text-[#C7D0EA]'
                            : 'font-semibold text-[#F59E0B]'
                        }`}
                      >
                        {cmp.submittedValue}
                      </td>
                      <td className="py-3 px-3 font-medium text-white">
                        {cmp.storedValue}
                      </td>
                      <td className="py-3 px-3">
                        {cmp.matches ? (
                          <span className="text-[12px] text-[#34D399]">
                            Match
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#F59E0B]">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            Mismatch
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Institutional Remarks & Manual Decision */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="institutional-remarks"
                className="text-[12px] font-medium text-[#C7D0EA]"
              >
                Institutional Remarks <span className="text-[#F43F5E]">*</span>
              </label>
              <textarea
                id="institutional-remarks"
                rows={3}
                value={remarks}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  setDecisionError('');
                }}
                placeholder="Document your manual registrar verification findings..."
                className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#A9B4D6]/60 outline-none focus:border-[#D4A84B] focus:ring-2 focus:ring-[#D4A84B]/20"
              />
              {decisionError ? (
                <p className="text-[12px] text-[#F43F5E]">{decisionError}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleDecision('NOT_CONFIRMED')}
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#F43F5E]/40 bg-[#F43F5E]/12 px-4 py-2.5 text-[13px] font-medium text-[#F43F5E] transition-colors hover:bg-[#F43F5E]/20"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>Mark Not Confirmed</span>
              </button>

              <button
                type="button"
                onClick={() => handleDecision('CONFIRMED')}
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#34D399]/40 bg-[#34D399]/15 px-4 py-2.5 text-[13px] font-semibold text-[#34D399] transition-colors hover:bg-[#34D399]/25"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Mark Institutionally Confirmed</span>
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}

import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  History,
  Printer,
  XCircle,
} from 'lucide-react';
import {
  downloadVerificationReport,
  printVerificationResult,
} from '../services/reportService';
import type { VerificationRequest } from '../types/credsure';
import { InstitutionalDecisionBadge, StatusBadge } from './StatusBadge';

interface VerificationResultViewProps {
  request: VerificationRequest;
  onBackToDashboard: () => void;
  onViewHistory: () => void;
  onVerifyAnother?: () => void;
}

export function VerificationResultView({
  request,
  onBackToDashboard,
  onViewHistory,
  onVerifyAnother,
}: VerificationResultViewProps) {
  const isVerified = request.status === 'VERIFIED';
  const isNotFound = request.status === 'NOT FOUND';

  const bannerTheme = isVerified
    ? {
        border: 'border-[#34D399]/40',
        bg: 'bg-[#34D399]/10',
        titleColor: 'text-[#34D399]',
        icon: <CheckCircle2 className="h-8 w-8 text-[#34D399] shrink-0" />,
        message:
          'All submitted details match the authenticated institutional record. The verification result has been recorded in the audit log.',
      }
    : isNotFound
      ? {
          border: 'border-[#F43F5E]/40',
          bg: 'bg-[#F43F5E]/10',
          titleColor: 'text-[#F43F5E]',
          icon: <XCircle className="h-8 w-8 text-[#F43F5E] shrink-0" />,
          message:
            'No academic record exists for the submitted institution name and student ID.',
        }
      : {
          border: 'border-[#F59E0B]/45',
          bg: 'bg-[#F59E0B]/10',
          titleColor: 'text-[#F59E0B]',
          icon: <AlertTriangle className="h-8 w-8 text-[#F59E0B] shrink-0" />,
          message:
            'A record exists, but one or more submitted details differ or are incomplete. The request has been referred to the educational institution for manual confirmation.',
        };

  return (
    <div className="flex flex-col gap-5 print-surface">
      {/* Mandatory Non-Official Demo Record Banner */}
      <div
        role="note"
        className="rounded-[12px] border border-[#D4A84B]/45 bg-[#D4A84B]/10 px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#D4A84B]"
      >
        DEMO CERTIFICATE RECORD – NOT AN OFFICIAL UNIVERSITY DOCUMENT
      </div>

      {/* Status Banner */}
      <div
        className={`rounded-[14px] border ${bannerTheme.border} ${bannerTheme.bg} p-6`}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="mt-0.5">{bannerTheme.icon}</div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A9B4D6]">
                Automated Verification Result
              </p>
              <h2
                className={`mt-1 font-sora text-[24px] font-bold tracking-tight ${bannerTheme.titleColor}`}
              >
                {request.status}
              </h2>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#C7D0EA]">
                {bannerTheme.message}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
            <span className="text-[11px] text-[#A9B4D6]">Request ID</span>
            <span className="font-mono-id text-[14px] font-semibold text-[#D4A84B]">
              {request.requestId}
            </span>
            <span className="text-[11px] text-[#A9B4D6] tabular-nums">
              {new Date(request.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Submitted & Verified Details Card */}
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26336B] pb-4 mb-5">
          <div>
            <h3 className="font-sora text-[16px] font-medium text-white">
              Credential Verification Summary
            </h3>
            <p className="text-[12px] text-[#A9B4D6]">
              Submitted details evaluated deterministically against institutional records
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Request ID</dt>
            <dd className="mt-1 font-mono-id text-[13px] font-medium text-[#D4A84B]">
              {request.requestId}
            </dd>
          </div>

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Student Name</dt>
            <dd className="mt-1 text-[13px] font-medium text-white">
              {request.submittedStudentName}
            </dd>
          </div>

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Student ID</dt>
            <dd className="mt-1 font-mono-id text-[13px] font-medium text-white">
              {request.submittedStudentId}
            </dd>
          </div>

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Institution</dt>
            <dd className="mt-1 text-[13px] font-medium text-white">
              {request.submittedInstitutionName} (Demonstration Institution)
            </dd>
          </div>

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Course</dt>
            <dd className="mt-1 text-[13px] font-medium text-white">
              {request.submittedCourse}
            </dd>
          </div>

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Graduation Year</dt>
            <dd className="mt-1 text-[13px] font-medium text-white tabular-nums">
              {request.submittedGraduationYear}
            </dd>
          </div>

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Certificate Number</dt>
            <dd className="mt-1 font-mono-id text-[13px] font-medium text-white">
              {request.submittedCertificateNumber}
            </dd>
          </div>

          {request.matchedUcid ? (
            <div
              className={`rounded-[10px] px-4 py-3 ${
                isVerified
                  ? 'border border-[#34D399]/35 bg-[#34D399]/8'
                  : 'border border-[#26336B]/80 bg-[#0B1433]'
              }`}
            >
              <dt
                className={`text-[11px] ${
                  isVerified ? 'text-[#34D399]' : 'text-[#A9B4D6]'
                }`}
              >
                Unique Certificate ID
              </dt>
              <dd
                className={`mt-1 font-mono-id text-[14px] font-semibold ${
                  isVerified ? 'text-[#34D399]' : 'text-[#D4A84B]'
                }`}
              >
                {request.matchedUcid}
              </dd>
            </div>
          ) : null}

          {request.matchedRecordStatus ? (
            <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
              <dt className="text-[11px] text-[#A9B4D6]">Record Status</dt>
              <dd className="mt-1 text-[13px] font-medium text-[#34D399]">
                {request.matchedRecordStatus}
              </dd>
            </div>
          ) : null}

          {request.matchedFacultyReference ? (
            <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
              <dt className="text-[11px] text-[#A9B4D6]">Faculty Reference</dt>
              <dd className="mt-1 text-[13px] font-medium text-white">
                {request.matchedFacultyReference}
              </dd>
            </div>
          ) : null}

          <div className="rounded-[10px] border border-[#26336B]/80 bg-[#0B1433] px-4 py-3">
            <dt className="text-[11px] text-[#A9B4D6]">Verification Date</dt>
            <dd className="mt-1 text-[13px] font-medium text-white tabular-nums">
              {new Date(request.createdAt).toLocaleString()}
            </dd>
          </div>
        </dl>
      </div>

      {/* Comparison Table for Further Institutional Verification */}
      {request.status === 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION' &&
      request.comparisons &&
      request.comparisons.length > 0 ? (
        <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-sora text-[16px] font-medium text-white">
                Field-by-Field Discrepancy Comparison
              </h3>
              <p className="text-[12px] text-[#A9B4D6]">
                Mismatching fields are highlighted in orange for institutional review
              </p>
            </div>
            {request.institutionalReview ? (
              <InstitutionalDecisionBadge
                decision={request.institutionalReview.decision}
              />
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#26336B] text-[11px] font-semibold uppercase tracking-wider text-[#A9B4D6]">
                  <th className="py-2.5 px-3">Field</th>
                  <th className="py-2.5 px-3">Submitted Value</th>
                  <th className="py-2.5 px-3">Stored Record Value</th>
                  <th className="py-2.5 px-3">Comparison</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26336B]/60">
                {request.comparisons.map((cmp) => (
                  <tr
                    key={cmp.field}
                    className={
                      cmp.matches
                        ? 'bg-transparent'
                        : 'bg-[#F59E0B]/12'
                    }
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
                    <td
                      className={`py-3 px-3 ${
                        cmp.matches
                          ? 'text-[#C7D0EA]'
                          : 'font-semibold text-white'
                      }`}
                    >
                      {cmp.storedValue}
                    </td>
                    <td className="py-3 px-3">
                      {cmp.matches ? (
                        <span className="text-[12px] font-medium text-[#34D399]">
                          Matched
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#F59E0B]">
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

          {request.institutionalReview &&
          request.institutionalReview.decision !== 'PENDING' ? (
            <div className="mt-4 rounded-[10px] border border-[#26336B] bg-[#0B1433] p-4">
              <p className="text-[12px] font-semibold text-white">
                Separate Institutional Manual Decision:{' '}
                <span
                  className={
                    request.institutionalReview.decision === 'CONFIRMED'
                      ? 'text-[#34D399]'
                      : 'text-[#F43F5E]'
                  }
                >
                  {request.institutionalReview.decision === 'CONFIRMED'
                    ? 'Institutionally Confirmed'
                    : 'Not Confirmed'}
                </span>
              </p>
              {request.institutionalReview.remarks ? (
                <p className="mt-1 text-[13px] text-[#C7D0EA]">
                  Remarks: {request.institutionalReview.remarks}
                </p>
              ) : null}
              <p className="mt-1 text-[11px] text-[#A9B4D6]">
                Reviewed by {request.institutionalReview.reviewedBy} on{' '}
                {new Date(request.institutionalReview.reviewedAt).toLocaleString()}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Action Buttons */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B2552] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-[#C7D0EA] transition-colors hover:bg-[#1B2552] hover:text-white whitespace-nowrap shrink-0"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>View Verification History</span>
          </button>

          {onVerifyAnother ? (
            <button
              type="button"
              onClick={onVerifyAnother}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-[#D4A84B] transition-colors hover:bg-[#1B2552] whitespace-nowrap shrink-0"
            >
              <span>Verify Another Credential</span>
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={printVerificationResult}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B2552] whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print Result</span>
          </button>

          <button
            type="button"
            onClick={() => downloadVerificationReport(request)}
            className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 text-[13px] font-medium text-white whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Verification Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}

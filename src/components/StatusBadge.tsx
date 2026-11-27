import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type {
  InstitutionalDecisionStatus,
  VerificationStatus,
} from '../types/credsure';

interface StatusBadgeProps {
  status: VerificationStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#34D399]/30 bg-[#34D399]/12 px-2.5 py-1 text-xs font-semibold text-[#34D399] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>VERIFIED</span>
      </span>
    );
  }

  if (status === 'NOT FOUND') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F43F5E]/30 bg-[#F43F5E]/12 px-2.5 py-1 text-xs font-semibold text-[#F43F5E] whitespace-nowrap shrink-0">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>NOT FOUND</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/12 px-2.5 py-1 text-xs font-semibold text-[#F59E0B] whitespace-nowrap shrink-0"
      title="REQUIRES FURTHER INSTITUTIONAL VERIFICATION"
    >
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {compact
          ? 'FURTHER VERIFICATION'
          : 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION'}
      </span>
    </span>
  );
}

interface InstitutionalDecisionBadgeProps {
  decision?: InstitutionalDecisionStatus;
}

export function InstitutionalDecisionBadge({
  decision = 'PENDING',
}: InstitutionalDecisionBadgeProps) {
  if (decision === 'CONFIRMED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#34D399]/30 bg-[#34D399]/12 px-2.5 py-1 text-xs font-semibold text-[#34D399] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Institutionally Confirmed</span>
      </span>
    );
  }

  if (decision === 'NOT_CONFIRMED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F43F5E]/30 bg-[#F43F5E]/12 px-2.5 py-1 text-xs font-semibold text-[#F43F5E] whitespace-nowrap shrink-0">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Not Confirmed</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/12 px-2.5 py-1 text-xs font-semibold text-[#F59E0B] whitespace-nowrap shrink-0">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Pending Review</span>
    </span>
  );
}

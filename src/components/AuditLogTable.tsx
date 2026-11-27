import React from 'react';
import { DataTable, type DataTableColumn } from './DataTable';
import type { AuditLog } from '../types/credsure';

interface AuditLogTableProps {
  logs: AuditLog[];
  compact?: boolean;
}

export function AuditLogTable({ logs, compact = false }: AuditLogTableProps) {
  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (compact) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const compactColumns: DataTableColumn<AuditLog>[] = [
    {
      key: 'time',
      header: 'Time',
      render: (log) => (
        <span className="font-mono-id text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {formatTimestamp(log.timestamp)}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (log) => (
        <span className="font-medium text-white whitespace-nowrap">
          {log.userName}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => (
        <span className="text-[#C7D0EA] whitespace-nowrap">{log.action}</span>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (log) => (
        <span className="text-[12px] text-[#C7D0EA]">{log.outcome}</span>
      ),
    },
  ];

  const fullColumns: DataTableColumn<AuditLog>[] = [
    {
      key: 'logId',
      header: 'Log ID',
      render: (log) => (
        <span className="font-mono-id text-[12px] text-[#D4A84B] whitespace-nowrap">
          {log.logId}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (log) => (
        <span className="font-medium text-white whitespace-nowrap">
          {log.userName}
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (log) => (
        <span className="capitalize text-[#A9B4D6] whitespace-nowrap">
          {log.userRole}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => (
        <span className="font-medium text-[#C7D0EA] whitespace-nowrap">
          {log.action}
        </span>
      ),
    },
    {
      key: 'relatedId',
      header: 'Related Request / Record ID',
      render: (log) => (
        <span className="font-mono-id text-[12px] text-[#A5B4FC] whitespace-nowrap">
          {log.relatedId}
        </span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Date & Time',
      render: (log) => (
        <span className="font-mono-id text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {formatTimestamp(log.timestamp)}
        </span>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (log) => (
        <div className="flex flex-col">
          <span className="text-[#FFFFFF]">{log.outcome}</span>
          {log.details ? (
            <span className="text-[11px] text-[#A9B4D6]">{log.details}</span>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={compact ? compactColumns : fullColumns}
      data={logs}
      rowKey={(log) => log.id}
      emptyTitle="No audit logs match your filter"
      emptyMessage="Try clearing your search or filter criteria to inspect all system events."
    />
  );
}

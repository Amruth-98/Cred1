import type { AcademicRecord, VerificationRequest } from '../types/credsure';

export function printVerificationResult(): void {
  window.print();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function downloadVerificationReport(request: VerificationRequest): void {
  const comparisonRows = (request.comparisons || [])
    .map(
      (cmp) => `
      <tr style="background:${cmp.matches ? '#FFFFFF' : '#FFF7ED'};">
        <td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">${escapeHtml(cmp.field)}</td>
        <td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(cmp.submittedValue)}</td>
        <td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(cmp.storedValue)}</td>
        <td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;color:${cmp.matches ? '#059669' : '#D97706'};">
          ${cmp.matches ? 'MATCH' : 'MISMATCH'}
        </td>
      </tr>`
    )
    .join('');

  const institutionalSection = request.institutionalReview
    ? `
      <div style="margin-top:24px;padding:16px;border:1px solid #CBD5E1;border-radius:10px;background:#F8FAFC;">
        <h3 style="margin:0 0 8px 0;font-size:15px;">Institutional Manual Review</h3>
        <p style="margin:4px 0;"><strong>Decision:</strong> ${escapeHtml(request.institutionalReview.decision)}</p>
        <p style="margin:4px 0;"><strong>Remarks:</strong> ${escapeHtml(request.institutionalReview.remarks || 'Pending institutional confirmation')}</p>
        ${
          request.institutionalReview.reviewedBy
            ? `<p style="margin:4px 0;"><strong>Reviewed By:</strong> ${escapeHtml(request.institutionalReview.reviewedBy)} (${new Date(request.institutionalReview.reviewedAt).toLocaleString()})</p>`
            : ''
        }
      </div>`
    : '';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>CredSure Verification Report — ${escapeHtml(request.requestId)}</title>
</head>
<body style="font-family:Inter,Arial,sans-serif;background:#F8FAFC;color:#0F172A;padding:36px;">
  <div style="max-width:820px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:14px;padding:32px;">
    <div style="padding:10px 14px;border-radius:8px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;font-size:12px;font-weight:700;letter-spacing:0.04em;margin-bottom:20px;text-align:center;">
      DEMO CERTIFICATE RECORD – NOT AN OFFICIAL UNIVERSITY DOCUMENT
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #E2E8F0;padding-bottom:16px;margin-bottom:24px;">
      <div>
        <h1 style="margin:0;font-size:24px;color:#0B1433;">CredSure — Verification Report</h1>
        <p style="margin:4px 0 0 0;color:#D4A84B;font-style:italic;font-weight:600;">Trust, verified.</p>
      </div>
      <div style="text-align:right;font-family:monospace;font-size:13px;">
        <div><strong>Request ID:</strong> ${escapeHtml(request.requestId)}</div>
        <div><strong>Generated:</strong> ${new Date(request.createdAt).toLocaleString()}</div>
      </div>
    </div>

    <div style="padding:16px;border-radius:10px;background:${
      request.status === 'VERIFIED'
        ? '#ECFDF5'
        : request.status === 'NOT FOUND'
          ? '#FFF1F2'
          : '#FFFBEB'
    };border:1px solid ${
      request.status === 'VERIFIED'
        ? '#A7F3D0'
        : request.status === 'NOT FOUND'
          ? '#FECDD3'
          : '#FDE68A'
    };margin-bottom:24px;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;">Automated Verification Outcome</div>
      <div style="font-size:20px;font-weight:700;margin-top:4px;color:${
        request.status === 'VERIFIED'
          ? '#059669'
          : request.status === 'NOT FOUND'
            ? '#E11D48'
            : '#D97706'
      };">${escapeHtml(request.status)}</div>
    </div>

    <h2 style="font-size:16px;margin-bottom:12px;">Credential Details</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;font-size:14px;">
      <tr><td style="padding:8px 12px;border:1px solid #CBD5E1;width:230px;font-weight:600;">Institution</td><td style="padding:8px 12px;border:1px solid #CBD5E1;">${escapeHtml(request.submittedInstitutionName)} (Demonstration Institution)</td></tr>
      <tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Student Name</td><td style="padding:8px 12px;border:1px solid #CBD5E1;">${escapeHtml(request.submittedStudentName)}</td></tr>
      <tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Student ID</td><td style="padding:8px 12px;border:1px solid #CBD5E1;font-family:monospace;">${escapeHtml(request.submittedStudentId)}</td></tr>
      <tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Course</td><td style="padding:8px 12px;border:1px solid #CBD5E1;">${escapeHtml(request.submittedCourse)}</td></tr>
      <tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Graduation Year</td><td style="padding:8px 12px;border:1px solid #CBD5E1;">${escapeHtml(request.submittedGraduationYear)}</td></tr>
      <tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Certificate Number</td><td style="padding:8px 12px;border:1px solid #CBD5E1;font-family:monospace;">${escapeHtml(request.submittedCertificateNumber)}</td></tr>
      ${
        request.matchedUcid
          ? `<tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Unique Certificate ID</td><td style="padding:8px 12px;border:1px solid #CBD5E1;font-family:monospace;">${escapeHtml(request.matchedUcid)}</td></tr>`
          : ''
      }
      ${
        request.matchedRecordStatus
          ? `<tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Record Status</td><td style="padding:8px 12px;border:1px solid #CBD5E1;">${escapeHtml(request.matchedRecordStatus)}</td></tr>`
          : ''
      }
      ${
        request.matchedFacultyReference
          ? `<tr><td style="padding:8px 12px;border:1px solid #CBD5E1;font-weight:600;">Faculty Reference</td><td style="padding:8px 12px;border:1px solid #CBD5E1;">${escapeHtml(request.matchedFacultyReference)}</td></tr>`
          : ''
      }
    </table>

    ${
      comparisonRows
        ? `<h2 style="font-size:16px;margin-bottom:12px;">Field-by-Field Deterministic Comparison</h2>
           <table style="width:100%;border-collapse:collapse;font-size:14px;">
             <thead>
               <tr style="background:#F1F5F9;">
                 <th style="padding:10px 12px;border:1px solid #CBD5E1;text-align:left;">Field</th>
                 <th style="padding:10px 12px;border:1px solid #CBD5E1;text-align:left;">Submitted Value</th>
                 <th style="padding:10px 12px;border:1px solid #CBD5E1;text-align:left;">Stored Record Value</th>
                 <th style="padding:10px 12px;border:1px solid #CBD5E1;text-align:left;">Match</th>
               </tr>
             </thead>
             <tbody>${comparisonRows}</tbody>
           </table>`
        : ''
    }

    ${institutionalSection}

    <p style="margin-top:28px;font-size:12px;color:#64748B;border-top:1px solid #E2E8F0;padding-top:12px;">
      DEMO CERTIFICATE RECORD – NOT AN OFFICIAL UNIVERSITY DOCUMENT. Fictitious demonstration data generated by CredSure Trust Vault prototype.
    </p>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${request.requestId}-veltech-demo-report.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadAcademicRecordCertificate(record: AcademicRecord): void {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>CredSure Demo Certificate Record — ${escapeHtml(record.certificateNumber)}</title>
</head>
<body style="font-family:Inter,Arial,sans-serif;background:#F8FAFC;color:#0F172A;padding:36px;">
  <div style="max-width:780px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:14px;padding:32px;">
    <div style="padding:10px 14px;border-radius:8px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;font-size:12px;font-weight:700;letter-spacing:0.04em;margin-bottom:20px;text-align:center;">
      DEMO CERTIFICATE RECORD – NOT AN OFFICIAL UNIVERSITY DOCUMENT
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #E2E8F0;padding-bottom:16px;margin-bottom:24px;">
      <div>
        <h1 style="margin:0;font-size:22px;color:#0B1433;">${escapeHtml(record.institutionName)} (Demonstration Institution)</h1>
        <p style="margin:4px 0 0 0;color:#D4A84B;font-style:italic;font-weight:600;">CredSure — Trust, verified.</p>
      </div>
      <div style="text-align:right;font-family:monospace;font-size:13px;">
        <div><strong>UCID:</strong> ${escapeHtml(record.ucid)}</div>
        <div><strong>Record Date:</strong> ${new Date(record.createdAt).toLocaleDateString()}</div>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;width:220px;font-weight:600;">Student Name</td><td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(record.studentName)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Student ID</td><td style="padding:10px 12px;border:1px solid #CBD5E1;font-family:monospace;">${escapeHtml(record.studentId)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Course</td><td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(record.course)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Graduation Year</td><td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(record.graduationYear)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Certificate Number</td><td style="padding:10px 12px;border:1px solid #CBD5E1;font-family:monospace;">${escapeHtml(record.certificateNumber)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Unique Certificate ID</td><td style="padding:10px 12px;border:1px solid #CBD5E1;font-family:monospace;">${escapeHtml(record.ucid)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Record Status</td><td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(record.recordStatus)}</td></tr>
      <tr><td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:600;">Faculty Reference</td><td style="padding:10px 12px;border:1px solid #CBD5E1;">${escapeHtml(record.facultyReference)}</td></tr>
    </table>
    <p style="margin-top:24px;font-size:12px;color:#64748B;">
      DEMO CERTIFICATE RECORD – NOT AN OFFICIAL UNIVERSITY DOCUMENT. This printout contains fictitious demonstration data only.
    </p>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${record.certificateNumber}-demo-certificate.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

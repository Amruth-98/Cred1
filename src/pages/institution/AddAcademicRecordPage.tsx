import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FilePlus2, FolderKanban } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { FileUploader } from '../../components/FileUploader';
import { FormInput } from '../../components/FormInput';
import { DEMONSTRATION_COURSES } from '../../data/seedData';
import { useCredSure } from '../../services/credSureStore';
import {
  generateNextCertificateNumber,
  validateVerificationInput,
} from '../../services/verificationEngine';
import type {
  AcademicRecord,
  AcademicRecordStatus,
  VerificationInput,
} from '../../types/credsure';

export function AddAcademicRecordPage() {
  const { currentUser, institutions, faculty, records, addAcademicRecord } =
    useCredSure();

  const nextSuggestedCertNumber = useMemo(
    () =>
      generateNextCertificateNumber(records.map((r) => r.certificateNumber)),
    [records]
  );

  const defaultFacultyRef = faculty[0]
    ? `${faculty[0].name} (Demo Assignment)`
    : 'Dr. Rajashekaran (Demo Assignment)';

  const [formState, setFormState] = useState<VerificationInput>({
    studentName: '',
    studentId: '',
    institutionName: currentUser?.organization || 'Veltech University',
    course: DEMONSTRATION_COURSES[0],
    graduationYear: '2025',
    certificateNumber: nextSuggestedCertNumber,
  });
  const [facultyReference, setFacultyReference] = useState(defaultFacultyRef);
  const [recordStatus, setRecordStatus] =
    useState<AcademicRecordStatus>('Graduated');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof VerificationInput, string>>
  >({});
  const [createdRecord, setCreatedRecord] = useState<AcademicRecord | null>(
    null
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateVerificationInput(formState);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const saved = addAcademicRecord({
      ...formState,
      facultyReference,
      recordStatus,
      awardYear: formState.graduationYear,
      sourceType: sourceFile ? 'uploaded' : 'manual',
    });
    setCreatedRecord(saved);

    const updatedNextCert = generateNextCertificateNumber([
      ...records.map((r) => r.certificateNumber),
      saved.certificateNumber,
    ]);

    setFormState({
      studentName: '',
      studentId: '',
      institutionName: currentUser?.organization || 'Veltech University',
      course: DEMONSTRATION_COURSES[0],
      graduationYear: '2025',
      certificateNumber: updatedNextCert,
    });
    setFacultyReference(defaultFacultyRef);
    setRecordStatus('Graduated');
    setSourceFile(null);
  };

  return (
    <DashboardLayout
      title="Add New Academic Record"
      headerRight={
        <Link
          to="/institution/records"
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2 text-[13px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
        >
          <FolderKanban className="h-4 w-4" aria-hidden="true" />
          <span>View All Records</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-3xl flex flex-col gap-5">
        {createdRecord ? (
          <div
            role="status"
            className="rounded-[14px] border border-[#34D399]/40 bg-[#34D399]/10 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="h-6 w-6 text-[#34D399] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-sora text-[16px] font-semibold text-[#34D399]">
                    Academic Record Stored Successfully
                  </h2>
                  <p className="mt-1 text-[13px] text-[#C7D0EA]">
                    Record for{' '}
                    <span className="font-semibold text-white">
                      {createdRecord.studentName}
                    </span>{' '}
                    (
                    <span className="font-mono-id text-white">
                      {createdRecord.studentId}
                    </span>{' '}
                    · {createdRecord.certificateNumber}) has been saved and
                    audited.
                  </p>
                </div>
              </div>
              <div className="rounded-[10px] border border-[#D4A84B]/50 bg-[#0B1433] px-4 py-2 text-right">
                <div className="text-[10px] uppercase tracking-wider text-[#A9B4D6]">
                  Generated Unique Certificate ID
                </div>
                <div className="font-mono-id text-[16px] font-bold text-[#D4A84B]">
                  {createdRecord.ucid}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
          <div className="border-b border-[#26336B] pb-4 mb-5">
            <h2 className="font-sora text-[17px] font-semibold text-white">
              Register Authenticated Credential — Veltech University (Demo)
            </h2>
            <p className="mt-1 text-[12px] text-[#A9B4D6]">
              Sequential VTU certificate numbering and Unique Certificate
              Identifier (UCID) generation are provided automatically.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Student Name"
                value={formState.studentName}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, studentName: e.target.value }))
                }
                placeholder="e.g. Karthik"
                error={errors.studentName}
                required
              />

              <FormInput
                label="Student ID"
                value={formState.studentId}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, studentId: e.target.value }))
                }
                placeholder="e.g. VTU-2025-1011"
                error={errors.studentId}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inst-name-input"
                  className="text-[12px] font-medium text-[#C7D0EA]"
                >
                  Institution Name <span className="text-[#F43F5E]">*</span>
                </label>
                <input
                  id="inst-name-input"
                  list="registered-institutions-list"
                  value={formState.institutionName}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      institutionName: e.target.value,
                    }))
                  }
                  placeholder="e.g. Veltech University"
                  className={`w-full rounded-[10px] border bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#A9B4D6]/60 outline-none focus:border-[#D4A84B] focus:ring-2 focus:ring-[#D4A84B]/20 ${
                    errors.institutionName
                      ? 'border-[#F43F5E]'
                      : 'border-[#26336B]'
                  }`}
                />
                <datalist id="registered-institutions-list">
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.name} />
                  ))}
                </datalist>
                {errors.institutionName ? (
                  <span className="text-[11px] text-[#F43F5E]">
                    {errors.institutionName}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="course-input"
                  className="text-[12px] font-medium text-[#C7D0EA]"
                >
                  Course (Demo Offerings){' '}
                  <span className="text-[#F43F5E]">*</span>
                </label>
                <input
                  id="course-input"
                  list="demo-courses-list"
                  value={formState.course}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, course: e.target.value }))
                  }
                  placeholder="e.g. B.Tech Computer Science and Engineering"
                  className={`w-full rounded-[10px] border bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#A9B4D6]/60 outline-none focus:border-[#D4A84B] focus:ring-2 focus:ring-[#D4A84B]/20 ${
                    errors.course ? 'border-[#F43F5E]' : 'border-[#26336B]'
                  }`}
                />
                <datalist id="demo-courses-list">
                  {DEMONSTRATION_COURSES.map((course) => (
                    <option key={course} value={course} />
                  ))}
                </datalist>
                {errors.course ? (
                  <span className="text-[11px] text-[#F43F5E]">
                    {errors.course}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Graduation Year"
                value={formState.graduationYear}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    graduationYear: e.target.value,
                  }))
                }
                placeholder="e.g. 2025"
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
                placeholder="e.g. VTU27641"
                error={errors.certificateNumber}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="add-faculty-reference"
                  className="text-[12px] font-medium text-[#C7D0EA]"
                >
                  Faculty Reference (Demonstration Entry)
                </label>
                <select
                  id="add-faculty-reference"
                  value={facultyReference}
                  onChange={(e) => setFacultyReference(e.target.value)}
                  className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#D4A84B]"
                >
                  {faculty.map((f) => {
                    const label = `${f.name} (Demo Assignment)`;
                    return (
                      <option key={f.id} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="add-record-status"
                  className="text-[12px] font-medium text-[#C7D0EA]"
                >
                  Record Status
                </label>
                <select
                  id="add-record-status"
                  value={recordStatus}
                  onChange={(e) =>
                    setRecordStatus(e.target.value as AcademicRecordStatus)
                  }
                  className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#D4A84B]"
                >
                  <option value="Graduated">Graduated</option>
                  <option value="Pending">Pending</option>
                  <option value="Revoked">Revoked</option>
                </select>
              </div>
            </div>

            <FileUploader
              label="Optional Supporting Certificate Upload"
              helperText="Attach demonstration transcript or certificate file (PDF, JPG, JPEG, PNG)"
              selectedFileName={sourceFile?.name}
              onFileSelect={setSourceFile}
            />

            <div className="mt-2 flex items-center justify-end gap-3">
              <button
                type="submit"
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-[13px] font-semibold text-white cursor-pointer"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Save Academic Record & Generate UCID</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

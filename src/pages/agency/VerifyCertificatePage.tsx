import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { FileUploader } from '../../components/FileUploader';
import { FormInput } from '../../components/FormInput';
import { VerificationResultView } from '../../components/VerificationResultView';
import {
  DEMONSTRATION_COURSES,
  SAMPLE_VERIFICATION_PRESETS,
} from '../../data/seedData';
import { useCredSure } from '../../services/credSureStore';
import { validateVerificationInput } from '../../services/verificationEngine';
import type { VerificationInput, VerificationRequest } from '../../types/credsure';

const EMPTY_INPUT: VerificationInput = {
  studentName: '',
  studentId: '',
  institutionName: '',
  course: '',
  graduationYear: '',
  certificateNumber: '',
};

export function VerifyCertificatePage() {
  const {
    institutions,
    verificationPrefill,
    setVerificationPrefill,
    submitVerificationRequest,
  } = useCredSure();
  const navigate = useNavigate();

  const [formState, setFormState] = useState<VerificationInput>(EMPTY_INPUT);
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>(
    undefined
  );
  const [ocrUsed, setOcrUsed] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof VerificationInput, string>>
  >({});
  const [resultRequest, setResultRequest] =
    useState<VerificationRequest | null>(null);
  const [activeSampleLabel, setActiveSampleLabel] = useState<string>('');

  // Populate from OCR Certificate Upload page if prefill exists
  useEffect(() => {
    if (verificationPrefill) {
      setFormState({
        studentName: verificationPrefill.studentName || '',
        studentId: verificationPrefill.studentId || '',
        institutionName: verificationPrefill.institutionName || '',
        course: verificationPrefill.course || '',
        graduationYear: verificationPrefill.graduationYear || '',
        certificateNumber: verificationPrefill.certificateNumber || '',
      });
      setUploadedFileName(verificationPrefill.uploadedFileName);
      setOcrUsed(Boolean(verificationPrefill.ocrUsed));
      setResultRequest(null);
      setErrors({});
      setVerificationPrefill(null);
    }
  }, [verificationPrefill, setVerificationPrefill]);

  const loadSample = (key: 'verified' | 'not_found' | 'further') => {
    const preset = SAMPLE_VERIFICATION_PRESETS[key];
    setFormState({ ...preset.input });
    setActiveSampleLabel(preset.description);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateVerificationInput(formState);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const created = submitVerificationRequest(formState, {
      uploadedFileName,
      ocrUsed,
    });
    setResultRequest(created);
  };

  return (
    <DashboardLayout title="Verify Educational Credential">
      {resultRequest ? (
        <VerificationResultView
          request={resultRequest}
          onBackToDashboard={() => navigate('/agency')}
          onViewHistory={() => navigate('/agency/history')}
          onVerifyAnother={() => {
            setResultRequest(null);
            setFormState(EMPTY_INPUT);
            setUploadedFileName(undefined);
            setOcrUsed(false);
            setActiveSampleLabel('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Primary Verification Form Panel */}
          <section className="xl:col-span-8 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#26336B] pb-4 mb-5">
              <div>
                <h2 className="font-sora text-[18px] font-semibold text-white">
                  Credential Verification Request
                </h2>
                <p className="mt-1 text-[12px] text-[#A9B4D6]">
                  Enter all six credential fields exactly as presented on the
                  candidate certificate.
                </p>
              </div>
              {ocrUsed ? (
                <span className="rounded-lg border border-[#D4A84B]/40 bg-[#D4A84B]/12 px-2.5 py-1 text-[11px] font-semibold text-[#D4A84B]">
                  Populated via OCR
                </span>
              ) : null}
            </div>

            {/* Demonstration Sample Buttons */}
            <div className="mb-5 rounded-[12px] border border-[#26336B] bg-[#0B1433] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-[12px] font-semibold text-[#D4A84B]">
                  Veltech University Demonstration Presets (Fictitious Data)
                </span>
                {activeSampleLabel ? (
                  <span className="text-[11px] text-[#A9B4D6]">
                    {activeSampleLabel}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => loadSample('verified')}
                  className="rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 px-3 py-2 text-[12px] font-medium text-[#34D399] transition-colors hover:bg-[#34D399]/20"
                >
                  Load Verified Sample
                </button>
                <button
                  type="button"
                  onClick={() => loadSample('not_found')}
                  className="rounded-lg border border-[#F43F5E]/35 bg-[#F43F5E]/10 px-3 py-2 text-[12px] font-medium text-[#F43F5E] transition-colors hover:bg-[#F43F5E]/20"
                >
                  Load Not Found Sample
                </button>
                <button
                  type="button"
                  onClick={() => loadSample('further')}
                  className="rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-2 text-[12px] font-medium text-[#F59E0B] transition-colors hover:bg-[#F59E0B]/20"
                >
                  Load Further Verification Sample
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  label="Student Name"
                  value={formState.studentName}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, studentName: e.target.value }))
                  }
                  placeholder="e.g. Amruthreddy"
                  error={errors.studentName}
                  required
                />

                <FormInput
                  label="Student ID"
                  value={formState.studentId}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, studentId: e.target.value }))
                  }
                  placeholder="e.g. VTU-2025-1001"
                  error={errors.studentId}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="verify-institution-name"
                    className="text-[12px] font-medium text-[#C7D0EA]"
                  >
                    Institution Name <span className="text-[#F43F5E]">*</span>
                  </label>
                  <input
                    id="verify-institution-name"
                    list="verify-institutions-list"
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
                  <datalist id="verify-institutions-list">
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
                    htmlFor="verify-course"
                    className="text-[12px] font-medium text-[#C7D0EA]"
                  >
                    Course <span className="text-[#F43F5E]">*</span>
                  </label>
                  <input
                    id="verify-course"
                    list="verify-courses-list"
                    value={formState.course}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, course: e.target.value }))
                    }
                    placeholder="e.g. B.Tech Computer Science and Engineering"
                    className={`w-full rounded-[10px] border bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#A9B4D6]/60 outline-none focus:border-[#D4A84B] focus:ring-2 focus:ring-[#D4A84B]/20 ${
                      errors.course ? 'border-[#F43F5E]' : 'border-[#26336B]'
                    }`}
                  />
                  <datalist id="verify-courses-list">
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
                  placeholder="e.g. VTU27631"
                  error={errors.certificateNumber}
                  required
                />
              </div>

              <FileUploader
                label="Optional Certificate Upload"
                helperText="Attach supporting certificate scan (PDF, JPG, JPEG, PNG)"
                selectedFileName={uploadedFileName}
                onFileSelect={(file) => setUploadedFileName(file?.name)}
              />

              <div className="mt-2 pt-2">
                <button
                  type="submit"
                  className="btn-primary-gradient inline-flex w-full items-center justify-center gap-2 rounded-[12px] px-6 py-3.5 text-[14px] font-semibold tracking-wide text-white cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>VERIFY EDUCATIONAL CREDENTIAL</span>
                </button>
              </div>
            </form>
          </section>

          {/* Information Panel */}
          <aside className="xl:col-span-4 flex flex-col gap-5">
            <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
              <div className="flex items-center gap-2.5 text-[#D4A84B]">
                <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h3 className="font-sora text-[15px] font-semibold text-white">
                  How Deterministic Verification Works
                </h3>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-[#C7D0EA]">
                Submitted details are compared strictly against authenticated
                Veltech University demonstration records stored in the Trust
                Vault registry.
              </p>

              <ol className="mt-4 space-y-3 border-t border-[#26336B] pt-4 text-[12px] text-[#A9B4D6]">
                <li>
                  <span className="font-semibold text-white">1. Normalization:</span>{' '}
                  Leading/trailing spaces are trimmed and values are lowercased.
                </li>
                <li>
                  <span className="font-semibold text-white">2. Primary Lookup:</span>{' '}
                  Records are located strictly by Institution Name and Student ID.
                </li>
                <li>
                  <span className="font-semibold text-[#F43F5E]">3. NOT FOUND:</span>{' '}
                  Returned if no record exists for the Institution + Student ID pair.
                </li>
                <li>
                  <span className="font-semibold text-[#34D399]">4. VERIFIED:</span>{' '}
                  Returned only when Course, Graduation Year, and Certificate Number
                  all match exactly.
                </li>
                <li>
                  <span className="font-semibold text-[#F59E0B]">
                    5. FURTHER VERIFICATION:
                  </span>{' '}
                  If a record exists but any comparison field differs, the request
                  is escalated to the institution for manual review.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}

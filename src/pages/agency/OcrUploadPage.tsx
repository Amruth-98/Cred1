import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  FileImage,
  Loader2,
  ScanText,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { FileUploader } from '../../components/FileUploader';
import { FormInput } from '../../components/FormInput';
import { VerificationResultView } from '../../components/VerificationResultView';
import { useCredSure } from '../../services/credSureStore';
import {
  generateDemoCertificateImageFile,
  processCertificateDocument,
} from '../../services/ocrService';
import { validateVerificationInput } from '../../services/verificationEngine';
import type { VerificationInput, VerificationRequest } from '../../types/credsure';

export function OcrUploadPage() {
  const { setVerificationPrefill, submitVerificationRequest } = useCredSure();
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [ocrError, setOcrError] = useState('');
  const [rawText, setRawText] = useState('');
  const [confidenceNotes, setConfidenceNotes] = useState<string[]>([]);
  const [hasExtracted, setHasExtracted] = useState(false);

  const [fields, setFields] = useState<VerificationInput>({
    studentName: '',
    studentId: '',
    institutionName: '',
    course: '',
    graduationYear: '',
    certificateNumber: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof VerificationInput, string>>
  >({});
  const [resultRequest, setResultRequest] =
    useState<VerificationRequest | null>(null);

  const runOcrOnFile = async (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setProgressPct(5);
    setProgressText('Preparing document...');
    setOcrError('');
    setHasExtracted(false);

    try {
      const outcome = await processCertificateDocument(file, (pct, msg) => {
        setProgressPct(pct);
        setProgressText(msg);
      });

      setRawText(outcome.rawText);
      setPreviewUrl(outcome.previewDataUrl);
      setConfidenceNotes(outcome.fields.confidenceNotes);
      setFields({
        studentName: outcome.fields.studentName || '',
        studentId: outcome.fields.studentId || '',
        institutionName: outcome.fields.institutionName || '',
        course: outcome.fields.course || '',
        graduationYear: outcome.fields.graduationYear || '',
        certificateNumber: outcome.fields.certificateNumber || '',
      });
      setHasExtracted(true);
    } catch (err) {
      setOcrError(
        err instanceof Error
          ? `${err.message} You can still enter the certificate details manually below.`
          : 'OCR extraction could not process this file. Please enter the certificate fields manually below.'
      );
      setHasExtracted(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(undefined);
      setRawText('');
      setConfidenceNotes([]);
      setHasExtracted(false);
      setOcrError('');
      return;
    }
    void runOcrOnFile(file);
  };

  const handleRunSampleOcr = async (variant: 'verified' | 'further') => {
    try {
      const sampleFile = await generateDemoCertificateImageFile(variant);
      await runOcrOnFile(sampleFile);
    } catch {
      setOcrError(
        'Could not generate sample certificate image. Enter fields manually below.'
      );
    }
  };

  const handlePopulateForm = () => {
    setVerificationPrefill({
      ...fields,
      uploadedFileName: selectedFile?.name,
      ocrUsed: true,
      rawExtractedText: rawText,
    });
    navigate('/agency/verify');
  };

  const handleVerifyDirectly = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateVerificationInput(fields);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    const req = submitVerificationRequest(fields, {
      uploadedFileName: selectedFile?.name,
      ocrUsed: true,
    });
    setResultRequest(req);
  };

  return (
    <DashboardLayout title="OCR Certificate Upload">
      {resultRequest ? (
        <VerificationResultView
          request={resultRequest}
          onBackToDashboard={() => navigate('/agency')}
          onViewHistory={() => navigate('/agency/history')}
          onVerifyAnother={() => {
            setResultRequest(null);
            handleFileChange(null);
            setFields({
              studentName: '',
              studentId: '',
              institutionName: '',
              course: '',
              graduationYear: '',
              certificateNumber: '',
            });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left Column: Upload & Raw OCR Output */}
          <section className="xl:col-span-6 flex flex-col gap-5">
            <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
              <div className="flex items-start justify-between gap-3 border-b border-[#26336B] pb-4 mb-5">
                <div>
                  <h2 className="font-sora text-[17px] font-semibold text-white">
                    Upload & Scan Certificate
                  </h2>
                  <p className="mt-1 text-[12px] text-[#A9B4D6]">
                    OCR reads printed text using Tesseract.js to assist data entry.
                    Authenticity is always determined strictly by the rule-based
                    verification engine.
                  </p>
                </div>
                <ScanText className="h-5 w-5 text-[#D4A84B] shrink-0" aria-hidden="true" />
              </div>

              <FileUploader
                label="Certificate Document (PDF, JPG, JPEG, PNG)"
                selectedFileName={selectedFile?.name}
                onFileSelect={handleFileChange}
              />

              {/* One-click Veltech Demo OCR Samples */}
              <div className="mt-4 rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3.5">
                <div className="text-[11px] font-semibold text-[#D4A84B] mb-2">
                  Test Live Tesseract OCR with Generated Veltech Demo Certificate
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => void handleRunSampleOcr('verified')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#111A3D] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1B2552] disabled:opacity-50"
                  >
                    <FileImage className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                    <span>Scan Amruthreddy (VTU27631) PNG</span>
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => void handleRunSampleOcr('further')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#111A3D] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1B2552] disabled:opacity-50"
                  >
                    <FileImage className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                    <span>Scan Gouse (VTU27632) PNG</span>
                  </button>
                </div>
              </div>

              {/* OCR Progress */}
              {isProcessing ? (
                <div className="mt-4 rounded-[10px] border border-[#26336B] bg-[#0B1433] p-4">
                  <div className="flex items-center justify-between text-[12px] text-white mb-2">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-[#D4A84B]" />
                      <span>{progressText}</span>
                    </span>
                    <span className="font-mono-id tabular-nums">{progressPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#111A3D]">
                    <div
                      className="h-full bg-[#D4A84B] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              ) : null}

              {ocrError ? (
                <div
                  role="alert"
                  className="mt-4 rounded-[10px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-[12px] text-[#F59E0B]"
                >
                  {ocrError}
                </div>
              ) : null}

              {previewUrl ? (
                <div className="mt-4">
                  <span className="block text-[11px] font-medium text-[#A9B4D6] mb-1.5">
                    Document Preview
                  </span>
                  <img
                    src={previewUrl}
                    alt="Uploaded certificate preview"
                    className="max-h-56 w-full rounded-[10px] border border-[#26336B] object-contain bg-white p-1"
                  />
                </div>
              ) : null}

              <div className="mt-4">
                <label
                  htmlFor="ocr-extracted-text"
                  className="block text-[12px] font-medium text-[#C7D0EA] mb-1.5"
                >
                  Extracted Certificate Text
                </label>
                <textarea
                  id="ocr-extracted-text"
                  rows={6}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Extracted text will appear here after scanning a document..."
                  className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] p-3 font-mono-id text-[12px] text-[#C7D0EA] placeholder:text-[#A9B4D6]/50 outline-none focus:border-[#D4A84B]"
                />
              </div>
            </div>
          </section>

          {/* Right Column: Review & Manual Correction Form */}
          <section className="xl:col-span-6 rounded-[14px] border border-[#26336B] bg-[#111A3D] p-6">
            <div className="border-b border-[#26336B] pb-4 mb-5">
              <h2 className="font-sora text-[17px] font-semibold text-white">
                Review & Correct Extracted Fields
              </h2>
              <p className="mt-1 text-[12px] text-[#A9B4D6]">
                Verify OCR-detected fields or enter values manually as a fallback,
                then populate the verification form or submit directly.
              </p>
            </div>

            {hasExtracted && confidenceNotes.length > 0 ? (
              <div className="mb-4 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[12px] text-[#C7D0EA]">
                {confidenceNotes.join(' ')}
              </div>
            ) : null}

            <form
              onSubmit={handleVerifyDirectly}
              className="flex flex-col gap-4"
              noValidate
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  label="Student Name"
                  value={fields.studentName}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, studentName: e.target.value }))
                  }
                  placeholder="e.g. Amruthreddy"
                  error={fieldErrors.studentName}
                  required
                />

                <FormInput
                  label="Student ID"
                  value={fields.studentId}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, studentId: e.target.value }))
                  }
                  placeholder="e.g. VTU-2025-1001"
                  error={fieldErrors.studentId}
                  required
                />
              </div>

              <FormInput
                label="Institution Name"
                value={fields.institutionName}
                onChange={(e) =>
                  setFields((f) => ({ ...f, institutionName: e.target.value }))
                }
                placeholder="e.g. Veltech University"
                error={fieldErrors.institutionName}
                required
              />

              <FormInput
                label="Course"
                value={fields.course}
                onChange={(e) =>
                  setFields((f) => ({ ...f, course: e.target.value }))
                }
                placeholder="e.g. B.Tech Computer Science and Engineering"
                error={fieldErrors.course}
                required
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  label="Graduation Year"
                  value={fields.graduationYear}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, graduationYear: e.target.value }))
                  }
                  placeholder="e.g. 2025"
                  error={fieldErrors.graduationYear}
                  required
                />

                <FormInput
                  label="Certificate Number"
                  value={fields.certificateNumber}
                  onChange={(e) =>
                    setFields((f) => ({
                      ...f,
                      certificateNumber: e.target.value,
                    }))
                  }
                  placeholder="e.g. VTU27631"
                  error={fieldErrors.certificateNumber}
                  required
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handlePopulateForm}
                  className="inline-flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2.5 text-[13px] font-medium text-[#D4A84B] transition-colors hover:bg-[#1B2552] whitespace-nowrap"
                >
                  <span>Populate Verification Form</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="submit"
                  className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Verify Extracted Details</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

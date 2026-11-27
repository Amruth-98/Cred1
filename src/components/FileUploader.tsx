import React, { useRef, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';

interface FileUploaderProps {
  accept?: string;
  selectedFileName?: string;
  onFileSelect: (file: File | null) => void;
  label?: string;
  helperText?: string;
}

export function FileUploader({
  accept = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png',
  selectedFileName,
  onFileSelect,
  label = 'Upload Certificate Document',
  helperText = 'Accepted formats: PDF, JPG, JPEG, PNG',
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelect(files[0]);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12px] font-medium text-[#C7D0EA]">{label}</span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-[12px] border border-dashed px-4 py-5 transition-colors ${
          isDragging
            ? 'border-[#D4A84B] bg-[#1B2552]/70'
            : 'border-[#26336B] bg-[#0B1433]/80 hover:border-[#D4A84B]/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => handleFiles(e.target.files)}
          className="sr-only"
          aria-label={label}
        />

        {selectedFileName ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#26336B] bg-[#111A3D] text-[#D4A84B]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-white">
                  {selectedFileName}
                </p>
                <p className="text-[11px] text-[#A9B4D6]">
                  Certificate file attached
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-lg border border-[#26336B] bg-[#111A3D] px-3 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:text-white whitespace-nowrap"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => {
                  if (inputRef.current) inputRef.current.value = '';
                  onFileSelect(null);
                }}
                aria-label="Remove uploaded file"
                className="rounded-lg border border-[#26336B] bg-[#111A3D] p-1.5 text-[#A9B4D6] hover:text-[#F43F5E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#26336B] bg-[#111A3D] text-[#D4A84B]">
              <Upload className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-[13px] font-medium text-white underline decoration-[#D4A84B]/70 underline-offset-4 hover:text-[#D4A84B]"
              >
                Choose a certificate file
              </button>
              <span className="text-[13px] text-[#A9B4D6]">
                {' '}
                or drag and drop here
              </span>
            </div>
            <p className="text-[11px] text-[#A9B4D6]">{helperText}</p>
          </div>
        )}
      </div>
    </div>
  );
}

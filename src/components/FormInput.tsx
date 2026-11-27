import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  variant?: 'dark' | 'light';
}

export function FormInput({
  label,
  error,
  helperText,
  variant = 'dark',
  id,
  className = '',
  ...props
}: FormInputProps) {
  const inputId = id || `input-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const inputStyles =
    variant === 'light'
      ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
      : 'bg-[#0B1433] border-[#26336B] text-white placeholder:text-[#A9B4D6]/60 focus:border-[#D4A84B] focus:ring-[#D4A84B]/20';

  const labelStyles =
    variant === 'light' ? 'text-slate-700' : 'text-[#C7D0EA]';

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className={`text-[12px] font-medium ${labelStyles}`}
      >
        {label}
        {props.required ? <span className="text-[#F43F5E] ml-1">*</span> : null}
      </label>
      <input
        id={inputId}
        className={`w-full rounded-[10px] border px-3.5 py-2.5 text-[13px] outline-none transition-colors focus:ring-2 ${inputStyles} ${
          error ? 'border-[#F43F5E]' : ''
        } ${className}`}
        {...props}
      />
      {error ? (
        <span className="text-[11px] text-[#F43F5E]">{error}</span>
      ) : helperText ? (
        <span
          className={`text-[11px] ${
            variant === 'light' ? 'text-slate-500' : 'text-[#A9B4D6]'
          }`}
        >
          {helperText}
        </span>
      ) : null}
    </div>
  );
}

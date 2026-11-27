import React from 'react';

interface CredSureLogoProps {
  size?: number;
  className?: string;
}

export function CredSureLogo({ size = 28, className = '' }: CredSureLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 3L5.5 7.2V15.4C5.5 22.1 9.95 27.95 16 29.7C22.05 27.95 26.5 22.1 26.5 15.4V7.2L16 3Z"
        stroke="#D4A84B"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3 16.2L14.5 19.4L21 12.6"
        stroke="#D4A84B"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

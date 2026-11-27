import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className = '',
}: SearchBarProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        className="pointer-events-none absolute left-3 h-4 w-4 text-[#A9B4D6]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] py-2 pl-9 pr-8 text-[13px] text-white placeholder:text-[#A9B4D6]/65 outline-none transition-colors focus:border-[#D4A84B] focus:ring-2 focus:ring-[#D4A84B]/20"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 rounded p-0.5 text-[#A9B4D6] hover:text-white focus-visible:outline-2 focus-visible:outline-[#D4A84B]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

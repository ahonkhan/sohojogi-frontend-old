"use client";

import React, { useState, useRef, useEffect, useMemo } from 'react';

export interface SearchableOption {
  value: string | number;
  label: string;
  subLabel?: string;
}

interface SearchableSelectProps {
  options: SearchableOption[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  disabled = false,
  className = '',
  id,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return options;
    const term = searchTerm.toLowerCase().trim();
    return options.filter((opt) => {
      const labelMatch = opt.label.toLowerCase().includes(term);
      const subLabelMatch = opt.subLabel ? opt.subLabel.toLowerCase().includes(term) : false;
      return labelMatch || subLabelMatch;
    });
  }, [options, searchTerm]);

  // Selected option display text
  const selectedOption = useMemo(() => {
    return options.find((opt) => String(opt.value) === String(value));
  }, [options, value]);

  const handleSelect = (val: string | number) => {
    onChange(String(val));
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full min-w-[130px] ${className}`}
      id={id}
    >
      {/* Trigger Button */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className={`flex items-center justify-between gap-2 rounded-[10px] border px-3.5 py-2.5 text-left transition-all duration-150 outline-none ${
          disabled ? 'cursor-not-allowed border-[#ff4500]/40 bg-slate-100 text-slate-400 opacity-75' : 'cursor-pointer bg-white'
        } ${isOpen ? 'border-[#ff4500] shadow-[0_0_0_3px_rgba(255,69,0,0.18)]' : 'border-[#ff4500]/65'}`}
      >
        <span className={`truncate text-sm ${selectedOption ? 'font-medium text-slate-900' : 'text-slate-500'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {selectedOption && String(selectedOption.value) !== '' && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              className="px-1 text-[13px] leading-none text-slate-400 transition hover:text-red-600"
              title="Clear selection"
            >
              ✕
            </span>
          )}
          <i
            className={`bi bi-chevron-down text-[11px] text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute inset-x-0 z-[1060] mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)]">
          {/* Search Box */}
          <div className="border-b border-slate-100 bg-slate-50 p-2">
            <div className="relative">
              <i className="bi bi-search absolute top-1/2 left-2.5 -translate-y-1/2 text-xs text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-md border border-[#ff4500]/60 bg-white py-1.5 pr-6 pl-8 text-xs outline-none focus:border-[#ff4500]"
                onClick={(e) => e.stopPropagation()}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-[220px] overflow-y-auto py-1" style={{ scrollbarWidth: 'thin' }}>
            {/* Default "All" option if placeholder provided and not searching */}
            {!searchTerm && placeholder && (
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleSelect('')}
                className={`flex cursor-pointer items-center justify-between px-3 py-2 text-[13px] ${
                  !value ? 'bg-emerald-50 font-bold text-emerald-700' : 'text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span>{placeholder}</span>
                {!value && <i className="bi bi-check2 text-emerald-600" />}
              </div>
            )}

            {filteredOptions.length === 0 ? (
              <div className="py-3 text-center text-xs text-slate-400">
                <i className="bi bi-search mb-1 block text-lg opacity-50" />
                No results found
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <div
                    key={opt.value}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelect(opt.value)}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-[13px] transition-colors ${
                      isSelected
                        ? 'bg-emerald-500/8 font-bold text-emerald-700'
                        : 'text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <i className="bi bi-check2 shrink-0 font-bold text-emerald-600" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

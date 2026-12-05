"use client";
import React, { useEffect } from 'react';

const SIZES: Record<string, string> = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  dismissible?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Tailwind modal: bottom-sheet on mobile, centered dialog on >=sm. */
export default function Modal({ open, onClose, size = 'md', dismissible = true, className = '', children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, dismissible, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="animate-fade absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" onClick={() => dismissible && onClose()} />
      <div
        className={`animate-modal relative max-h-[92vh] w-full overflow-y-auto rounded-b-none rounded-t-3xl border-0 bg-white shadow-2xl sm:rounded-3xl ${SIZES[size]} ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalCloseButton({ onClose, className = '' }: { onClose: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className={`icon-btn absolute top-3 right-3 z-10 ${className}`}
    >
      <span className="material-symbols-rounded" style={{ fontSize: 20 }}>close</span>
    </button>
  );
}

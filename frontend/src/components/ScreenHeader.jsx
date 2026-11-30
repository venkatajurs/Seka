import React from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function ScreenHeader({
  title,
  showBack = false,
  showClose = false,
  onBack,
  rightAction,
}) {
  const navigate = useNavigate();

  const handleNav = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="relative flex items-center justify-between pt-3 pb-2 px-1 min-h-[48px]">
      <div className="w-10 flex items-center justify-start">
        {showBack && (
          <button
            onClick={handleNav}
            aria-label="Go back"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-white border border-border-warm text-text-charcoal shadow-sm hover:bg-bg-cream transition-colors active:scale-95"
          >
            <ChevronLeft className="w-5 h-5 text-text-charcoal" />
          </button>
        )}
        {showClose && (
          <button
            onClick={handleNav}
            aria-label="Close"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-white border border-border-warm text-text-charcoal shadow-sm hover:bg-bg-cream transition-colors active:scale-95"
          >
            <X className="w-4 h-4 text-text-charcoal" />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center justify-center text-center">
        <BrandLogo size="sm" />
        {title && (
          <h1 className="text-[13px] font-semibold text-text-charcoal leading-tight mt-0.5">
            {title}
          </h1>
        )}
      </div>

      <div className="w-10 flex items-center justify-end">
        {rightAction}
      </div>
    </header>
  );
}

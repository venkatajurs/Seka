import React from 'react';

export default function BrandLogo({ size = 'md' }) {
  const isSmall = size === 'sm';
  return (
    <div className="flex items-center gap-1.5 select-none">
      <span className="w-2.5 h-2.5 rounded-full bg-primary-coral inline-block border-2 border-primary-soft"></span>
      <span className={`font-serif text-primary-terracotta tracking-tight ${isSmall ? 'text-base font-medium' : 'text-lg font-semibold'}`}>
        seka
      </span>
    </div>
  );
}

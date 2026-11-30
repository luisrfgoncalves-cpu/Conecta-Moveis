import Link from 'next/link';
import React from 'react';

interface GlowButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

/**
 * GlowButton inspirado em Cult UI & 21st.dev
 * Possui micro-interação tátil, alto contraste em celulares e brilho âmbar elegante.
 */
export function GlowButton({
  href,
  onClick,
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
}: GlowButtonProps) {
  const baseStyles =
    'relative group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 sm:px-8 sm:py-4 rounded-2xl text-sm sm:text-base font-extrabold tracking-wide transition-all duration-200 active:scale-[0.98] select-none text-center cursor-pointer min-h-[48px] touch-manipulation';

  let variantStyles = '';

  if (variant === 'primary') {
    variantStyles =
      'text-white bg-gradient-to-r from-amber-500 via-orange-600 to-amber-600 shadow-[0_10px_25px_-5px_rgba(234,88,12,0.45)] hover:shadow-[0_15px_35px_-5px_rgba(245,158,11,0.6)] border border-amber-400/40 hover:brightness-110';
  } else if (variant === 'secondary') {
    variantStyles =
      'text-slate-100 bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/35 backdrop-blur-xl shadow-lg hover:shadow-xl';
  } else {
    variantStyles =
      'text-amber-400 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400/60 shadow-sm';
  }

  const content = (
    <>
      {/* Luz interna de topo suave para efeito 3D sofisticado */}
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
      {children}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${baseStyles} ${variantStyles} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variantStyles} ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}
    >
      {content}
    </button>
  );
}

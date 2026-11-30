'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * BlurFade (Padrão Magic UI)
 * Entrada suave de blur-to-sharp com física de mola (spring) para seções e cards.
 */
interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  yOffset?: number;
}

export function BlurFade({
  children,
  className = '',
  delay = 0,
  duration = 0.45,
  yOffset = 14,
}: BlurFadeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        delay,
        duration,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * BorderBeam (Padrão Magic UI / 21st.dev)
 * Feixe de luz contínuo que percorre o contorno de cards e containers em destaque.
 */
interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
}

export function BorderBeam({
  className = '',
  size = 180,
  duration = 8,
  colorFrom = '#f59e0b',
  colorTo = '#ea580c',
}: BorderBeamProps) {
  return (
    <div
      style={
        {
          '--size': size,
          '--duration': `${duration}s`,
          '--color-from': colorFrom,
          '--color-to': colorTo,
        } as React.CSSProperties
      }
      className={`pointer-events-none absolute inset-0 rounded-[inherit] [border:1.5px_solid_transparent] ![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)] after:animate-border-beam after:absolute after:aspect-square after:w-[calc(var(--size)*1px)] after:[animation-delay:0s] after:[background:linear-gradient(to_left,var(--color-from),var(--color-to),transparent)] after:[offset-anchor:90%_50%] after:[offset-path:rect(0_auto_auto_0_round_24px)] ${className}`}
    />
  );
}

/**
 * AnimatedShinyText (Padrão Magic UI)
 * Brilho metálico suave que percorre textos em badges e selos.
 */
export function AnimatedShinyText({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center bg-gradient-to-r from-amber-200 via-white to-amber-200 bg-[length:200%_100%] bg-clip-text text-transparent animate-shimmer ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * SmoothDrawer (Padrão Cult UI / Framer Motion)
 * Gaveta animada para menus mobile com transição fluida.
 */
export function SmoothMobileDrawer({
  isOpen,
  children,
}: {
  isOpen: boolean;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="lg:hidden overflow-hidden bg-[#0a0e17]/98 backdrop-blur-2xl border-t border-white/10"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

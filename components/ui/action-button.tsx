'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActionButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary';
  size?: 'default' | 'sm';
  className?: string;
  title?: string;
  disabled?: boolean;
  external?: boolean;
}

export function ActionButton({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'default',
  className,
  title,
  disabled = false,
  external = false,
}: ActionButtonProps) {
  const baseClass = cn(
    'group/action inline-flex items-center justify-center rounded-full font-semibold shadow-sm transition-all duration-300 hover:shadow-md active:scale-[0.98] whitespace-nowrap cursor-pointer',
    size === 'sm'
      ? 'h-[34px] gap-2 pl-3.5 pr-1 py-0.5 text-[13.5px]'
      : 'h-[38px] gap-2.5 pl-4 pr-1 py-1 text-[14px]',
    variant === 'primary'
      ? 'bg-forest-500 hover:bg-forest-800 text-white'
      : 'border border-sage-300 bg-white/95 hover:bg-forest-800 hover:border-forest-800 text-forest-800 hover:text-white',
    disabled && 'opacity-50 pointer-events-none',
    className,
  );

  const arrowBadge = (
    <span
      className={cn(
        'relative overflow-hidden rounded-full flex items-center justify-center shrink-0 transition-colors duration-300',
        size === 'sm' ? 'w-[26px] h-[26px]' : 'w-7 h-7',
        variant === 'primary'
          ? 'bg-white text-forest-600 group-hover/action:text-forest-800'
          : 'bg-sage-100 text-forest-700 group-hover/action:bg-white group-hover/action:text-forest-800',
      )}
    >
      <ArrowUpRight className="w-4 h-4 stroke-[2.25] transition-transform duration-300 ease-out group-hover/action:translate-x-5 group-hover/action:-translate-y-5" />
      <ArrowUpRight className="absolute w-4 h-4 stroke-[2.25] -translate-x-5 translate-y-5 transition-transform duration-300 ease-out group-hover/action:translate-x-0 group-hover/action:translate-y-0" />
    </span>
  );

  if (href) {
    const isExternalOrProtocol =
      external ||
      href.startsWith('http') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#');

    if (isExternalOrProtocol) {
      return (
        <a
          href={href}
          className={baseClass}
          title={title}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
        >
          <span className="inline-flex items-center gap-1.5">{children}</span>
          {arrowBadge}
        </a>
      );
    }

    return (
      <Link href={href} className={baseClass} title={title}>
        <span className="inline-flex items-center gap-1.5">{children}</span>
        {arrowBadge}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={baseClass}
      title={title}
      disabled={disabled}
    >
      <span className="inline-flex items-center gap-1.5">{children}</span>
      {arrowBadge}
    </button>
  );
}

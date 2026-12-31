import React, { useRef, useState } from 'react';

interface InteractiveTiltCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
  onClick?: () => void;
  onMouseEnter?: () => void;
  as?: 'div' | 'article' | 'button';
  ariaPressed?: boolean;
}

/**
 * Interactive 3D perspective card with cursor-tracked radial glow, smooth lift, and scale.
 * Respects prefers-reduced-motion automatically.
 */
export function InteractiveTiltCard({
  children,
  className = '',
  glowColor = 'rgba(196, 107, 130, 0.26)',
  maxTilt = 5,
  onClick,
  onMouseEnter,
  as = 'div',
  ariaPressed,
}: InteractiveTiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * (maxTilt * 2);
    const rx = (0.5 - py) * (maxTilt * 2);

    setTilt({
      rx: Number(rx.toFixed(2)),
      ry: Number(ry.toFixed(2)),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  const transformStyle = tilt.hovered
    ? `perspective(960px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-5px) scale3d(1.015, 1.015, 1.015)`
    : 'perspective(960px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)';

  const baseProps = {
    onMouseEnter,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    onClick,
    style: {
      transform: transformStyle,
      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 220ms ease, border-color 220ms ease',
    },
    className: `group relative overflow-hidden ${className}`,
  };

  const glowLayer = (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      style={{
        opacity: tilt.hovered ? 1 : 0,
        background: `radial-gradient(380px circle at ${tilt.gx}% ${tilt.gy}%, ${glowColor}, transparent 70%)`,
      }}
    />
  );

  if (as === 'button') {
    return (
      <button
        ref={cardRef as unknown as React.RefObject<HTMLButtonElement>}
        type="button"
        aria-pressed={ariaPressed}
        {...baseProps}
      >
        {glowLayer}
        <div className="relative z-10 h-full">{children}</div>
      </button>
    );
  }

  if (as === 'article') {
    return (
      <article ref={cardRef as unknown as React.RefObject<HTMLElement>} {...baseProps}>
        {glowLayer}
        <div className="relative z-10 h-full">{children}</div>
      </article>
    );
  }

  return (
    <div ref={cardRef} {...baseProps}>
      {glowLayer}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

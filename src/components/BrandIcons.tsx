import React from 'react';

interface BrandIconProps {
  className?: string;
}

/**
 * Official React atom logo (orbital ellipses + nucleus)
 */
export function ReactBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg
      viewBox="-11.5 -10.23174 23 20.46348"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="0" cy="0" r="2.05" fill="#087EA4" className="dark:fill-[#61DAFB]" />
      <g stroke="#087EA4" className="dark:stroke-[#61DAFB]" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  );
}

/**
 * Official TypeScript badge emblem (#3178C6)
 */
export function TypeScriptBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="21" rx="3.2" fill="#3178C6" />
      <path
        d="M5.2 12.1H11.1V13.6H9.0V19.6H7.2V13.6H5.2V12.1ZM16.8 13.7C16.2 13.3 15.6 13.1 15.0 13.1C14.3 13.1 13.9 13.4 13.9 13.8C13.9 14.3 14.4 14.5 15.5 14.9C17.0 15.5 17.8 16.2 17.8 17.5C17.8 19.0 16.5 19.8 14.7 19.8C13.7 19.8 12.7 19.5 12.0 19.0V17.3C12.7 17.9 13.6 18.3 14.5 18.3C15.3 18.3 15.8 18.0 15.8 17.5C15.8 17.0 15.4 16.7 14.2 16.3C12.7 15.7 12.0 15.1 12.0 13.9C12.0 12.5 13.1 11.7 14.8 11.7C15.6 11.7 16.3 11.8 16.8 12.1V13.7Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official Tailwind CSS twin-wave glyph (#06B6D4 / #38BDF8)
 */
export function TailwindBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 6.036c-2.667 0-4.333 1.325-5 3.976 1-1.325 2.167-1.822 3.5-1.491.761.189 1.305.738 1.906 1.345C13.387 10.855 14.522 12 17 12c2.667 0 4.333-1.325 5-3.976-1 1.325-2.166 1.822-3.5 1.491-.761-.189-1.305-.738-1.907-1.345-.98-.99-2.114-2.134-4.593-2.134zM7 12c-2.667 0-4.333 1.325-5 3.976 1-1.325 2.167-1.822 3.5-1.491.761.189 1.305.738 1.907 1.345.98.99 2.113 2.134 4.593 2.134 2.667 0 4.333-1.325 5-3.976-1 1.325-2.167 1.822-3.5 1.491-.761-.189-1.305-.738-1.907-1.345C10.613 13.145 9.478 12 7 12z"
        fill="#06B6D4"
        className="dark:fill-[#38BDF8]"
      />
    </svg>
  );
}

/**
 * Official Vite prism + lightning bolt emblem
 */
export function ViteBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vitePrismGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#41D1FF" />
          <stop offset="100%" stopColor="#BD34FE" />
        </linearGradient>
        <linearGradient id="viteBoltGrad" x1="40%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor="#FFEA83" />
          <stop offset="40%" stopColor="#FFDD35" />
          <stop offset="100%" stopColor="#FFA800" />
        </linearGradient>
      </defs>
      <path
        d="M29.883 6.146 16.744 29.65c-.312.558-1.116.561-1.432.005L1.91 6.148c-.344-.604.173-1.335.853-1.213l13.153 2.35a.82.82 0 0 0 .29 0l12.88-2.347c.678-.124 1.196.602.797 1.208Z"
        fill="url(#vitePrismGrad)"
      />
      <path
        d="M21.844 2.132 12.115 4.04a.41.41 0 0 0-.33.377l-.598 10.111a.41.41 0 0 0 .502.423l2.708-.625c.254-.059.484.165.43.42l-.804 3.94c-.055.268.198.497.459.418l1.673-.508c.262-.08.515.151.459.42l-1.279 6.19c-.08.387.434.598.65.267l.143-.222 7.93-15.823c.133-.265-.096-.566-.387-.51l-2.79.538c-.263.05-.487-.194-.412-.45l1.82-6.306c.076-.26-.15-.504-.413-.452Z"
        fill="url(#viteBoltGrad)"
      />
    </svg>
  );
}

/**
 * Official Node.js hexagon JS mark (#5FA04E)
 */
export function NodeJsBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M11.998 1.5c-.31 0-.62.08-.894.237l-7.432 4.29A1.79 1.79 0 0 0 2.78 7.575v8.584c0 .638.34 1.227.892 1.547l7.432 4.29c.548.316 1.24.316 1.788 0l7.432-4.29a1.79 1.79 0 0 0 .894-1.547V7.575c0-.638-.34-1.228-.894-1.548l-7.432-4.29a1.79 1.79 0 0 0-.894-.237Z"
        fill="#5FA04E"
      />
      <path
        d="M10.1 8.4v5.72c0 .67-.3 1.01-.92 1.01-.29 0-.55-.07-.81-.2l-.38 1.28c.35.17.85.3 1.35.3 1.5 0 2.34-.82 2.34-2.36V8.4h-1.58Zm5.17-.12c-1.44 0-2.33.76-2.33 1.94 0 1.08.66 1.66 1.9 2.04.88.27 1.18.47 1.18.92 0 .48-.44.78-1.1.78-.68 0-1.26-.23-1.74-.54l-.45 1.29c.5.32 1.26.58 2.13.58 1.66 0 2.72-.82 2.72-2.17 0-1.12-.63-1.73-2-2.15-.84-.26-1.08-.44-1.08-.85 0-.37.35-.64.94-.64.58 0 1.05.16 1.44.38l.43-1.23c-.45-.23-1.05-.35-1.64-.35Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official Express.js monogram mark
 */
export function ExpressBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="1.5"
        y="3"
        width="21"
        height="18"
        rx="4"
        fill="#140D10"
        className="dark:fill-[#FAF5F0]"
      />
      <path
        d="M11.6 14.3c-.5.9-1.4 1.5-2.6 1.5-1.9 0-3.2-1.4-3.2-3.5 0-2.1 1.3-3.6 3.1-3.6 1.8 0 2.9 1.3 2.9 3.4v.5H7.2c.1 1.2.8 1.9 1.8 1.9.8 0 1.3-.3 1.6-.9l1 .7Zm-4.3-2.7h3.1c-.1-1-.7-1.6-1.5-1.6-.9 0-1.4.6-1.6 1.6Zm5.3 4.1 2.2-3.4-2-3.2h1.5l1.3 2.2 1.3-2.2h1.5l-2 3.2 2.2 3.4h-1.6l-1.4-2.4-1.4 2.4h-1.6Z"
        fill="#FAF5F0"
        className="dark:fill-[#140D10]"
      />
    </svg>
  );
}

/**
 * Official Google Gemini 4-pointed curved star emblem
 */
export function GeminiBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="geminiOfficialGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4796E3" />
          <stop offset="50%" stopColor="#9168C0" />
          <stop offset="100%" stopColor="#D96570" />
        </linearGradient>
      </defs>
      <path
        d="M12 1C12 7.075 7.075 12 1 12C7.075 12 12 16.925 12 23C12 16.925 16.925 12 23 12C16.925 12 12 7.075 12 1Z"
        fill="url(#geminiOfficialGrad)"
      />
    </svg>
  );
}

/**
 * Official PDF Trefoil & Document emblem (#E5322D)
 */
export function PdfJsBrandIcon({ className = 'h-7 w-7' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#E5322D" />
      <path
        d="M12.2 6.2c-.8 0-1.1.8-.9 1.9.2 1.2.8 2.4 1.3 3.4-.7 1.4-1.6 3-2.5 4.2-1.2.5-3.1 1.4-3.3 2.5-.1.7.5 1.2 1.2 1.1 1-.2 2.1-1.6 2.9-3 1.4-.5 3.1-.9 4.5-1.1 1 .8 2 1.3 2.7 1 .6-.3.8-1 .5-1.5-.4-.7-1.6-.9-2.9-.7-.8-.7-1.6-1.7-2.2-2.8.5-1.4.8-2.8.5-3.9-.2-.7-.9-1.1-1.8-1.1Zm-.1 1c.3 0 .5.3.5.8 0 .7-.2 1.6-.6 2.5-.4-.8-.6-1.7-.7-2.3-.1-.6.3-1 .8-1Zm.8 5.2c.5.8 1.1 1.6 1.8 2.2-1.1.2-2.3.5-3.4.9.6-1 1.2-2.1 1.6-3.1Zm3.1 2.7c.7-.1 1.3.1 1.4.4.1.3-.1.6-.4.7-.4.1-1-.2-1.7-.8l.7-.3Zm-6.6 1.4c-.6 1-1.3 1.8-1.8 1.9-.3 0-.4-.2-.4-.4.1-.4.9-1 2.2-1.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official GitHub Invertocat mark
 */
export function GitHubBrandIcon({ className = 'h-6 w-6' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.52.1.72-.23.72-.5 0-.25-.01-1.08-.01-1.95-2.64.49-3.32-.64-3.53-1.23-.12-.3-.63-1.23-1.07-1.48-.37-.2-.89-.68-.01-.69.82-.01 1.41.75 1.61 1.07.94 1.58 2.44 1.14 3.04.87.09-.68.37-1.14.67-1.4-2.34-.27-4.79-1.17-4.79-5.2 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.35.1-2.81 0 0 .88-.28 2.89 1.08a10 10 0 0 1 2.63-.35c.89 0 1.79.12 2.63.35 2.01-1.36 2.89-1.08 2.89-1.08.57 1.46.21 2.54.1 2.81.67.73 1.08 1.67 1.08 2.82 0 4.04-2.46 4.93-4.81 5.19.38.33.71.96.71 1.94 0 1.4-.01 2.53-.01 2.88 0 .28.19.61.73.5A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z"
      />
    </svg>
  );
}

interface LogoMarkProps {
  size?: number;
  className?: string;
}

export function LogoMark({ size = 24, className = '' }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="3"
        width="24"
        height="26"
        rx="5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M10 11H22M10 16H19M10 21H15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="21" cy="21" r="2.4" fill="#B85A73" />
    </svg>
  );
}

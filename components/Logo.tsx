interface LogoProps {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

export function Logo({ size = 28, withWordmark = true, className }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="10" fill="#2E5079" />
        <rect x="8" y="8" width="24" height="24" rx="4" fill="#EAF1F8" />
        <rect x="8" y="8" width="24" height="7" rx="3" fill="#5C82AC" />
        <path
          d="M13 22.5L17.5 27L27 16.5"
          stroke="#2E5079"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withWordmark && (
        <span className="text-sm font-bold uppercase tracking-widest text-navy">Habitly</span>
      )}
    </div>
  );
}

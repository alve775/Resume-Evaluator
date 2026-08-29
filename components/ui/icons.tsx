/**
 * Inline SVG icon set (Heroicons-derived paths, 24x24 outline).
 *
 * All icons draw with `stroke="currentColor"` so they take the colour of the
 * surrounding text — one component covers signal-lime, status red and muted
 * grey with no per-colour variants. They are decorative by default
 * (aria-hidden); the meaning always lives in adjacent text.
 */

type IconProps = {
  className?: string;
};

function Svg({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function UploadIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M12 3v13.5" />
    </Svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m4.5 12.75 6 6 9-13.5" />
    </Svg>
  );
}

export function AlertIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 9v3.75m0 3.75h.008" />
      <path d="M10.34 3.94 1.9 18.5A1.9 1.9 0 0 0 3.56 21.4h16.88a1.9 1.9 0 0 0 1.66-2.9L13.66 3.94a1.9 1.9 0 0 0-3.32 0Z" />
    </Svg>
  );
}

export function XIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 18 18 6M6 6l12 12" />
    </Svg>
  );
}

export function ShieldCheckIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 12.75 11.25 15 15 9.75" />
      <path d="M12 21a9 9 0 0 0 8.25-13.5L12 3 3.75 7.5A9 9 0 0 0 12 21Z" />
    </Svg>
  );
}

export function GaugeIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M3.75 18a8.25 8.25 0 1 1 16.5 0" />
      <path d="M12 18l4-5" />
      <circle cx="12" cy="18" r="1.1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function SparkIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3v4.5M12 16.5V21M4.5 12H3m18 0h-1.5M6.7 6.7 5.6 5.6m12.8 12.8-1.1-1.1m0-10.6 1.1-1.1M5.6 18.4l1.1-1.1" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  );
}

export function TargetIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8.25" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function DocumentIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M19.5 14.25V6.108c0-1.135-.845-2.098-1.976-2.192a48 48 0 0 0-1.024-.076" />
      <path d="M16.5 3.84A2.25 2.25 0 0 0 14.25 3h-4.5A2.25 2.25 0 0 0 7.5 3.84" />
      <path d="M7.5 3.84a48 48 0 0 0-1.024.076C5.345 4.01 4.5 4.973 4.5 6.108V19.5A2.25 2.25 0 0 0 6.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-1.5" />
      <path d="M9 12.75h6M9 16.5h3.75" />
    </Svg>
  );
}

export function DownloadIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5" />
      <path d="M16.5 12 12 16.5 7.5 12" />
      <path d="M12 16.5V3" />
    </Svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4.5 12h15m0 0-6-6m6 6-6 6" />
    </Svg>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2" />
      <path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5" />
    </Svg>
  );
}

export function LayersIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m12 3 8.25 4.5L12 12 3.75 7.5 12 3Z" />
      <path d="m3.75 12 8.25 4.5L20.25 12" />
      <path d="m3.75 16.5 8.25 4.5 8.25-4.5" />
    </Svg>
  );
}

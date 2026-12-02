interface EyebrowProps {
  children: string;
  className?: string;
}

export const Eyebrow = ({ children, className = '' }: EyebrowProps) => (
  <div
    className={`flex items-center gap-[0.75rem] rv-text-eyebrow font-medium uppercase tracking-[0.22em] text-[var(--muted)] ${className}`}
  >
    <span
      aria-hidden="true"
      className="h-[0.5rem] w-[0.5rem] shrink-0 rounded-full bg-[var(--accent)]"
    />
    <span>{children}</span>
  </div>
);

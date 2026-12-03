export default function Logo({ size = 32, withText = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path d="M9 9.5h14a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 21V11A1.5 1.5 0 0 1 9 9.5z" fill="#fffdf8" />
        <path d="M11.5 16.2l3 3 6-6.2" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="11" y="6.5" width="2.4" height="5" rx="1.2" fill="#fffdf8" />
        <rect x="18.6" y="6.5" width="2.4" height="5" rx="1.2" fill="#fffdf8" />
      </svg>
      {withText && <span className="logo-text">MenteeDesk</span>}
    </span>
  );
}

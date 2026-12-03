export default function EmptyState({ title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-art" aria-hidden="true">
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect x="8" y="12" width="40" height="34" rx="6" stroke="currentColor" strokeWidth="2.5" />
          <path d="M8 22h40" stroke="currentColor" strokeWidth="2.5" />
          <path d="M18 8v8M38 8v8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 33h16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
        </svg>
      </div>
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {action}
    </div>
  );
}

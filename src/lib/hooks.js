import { useEffect, useState } from 'react';

/** A Date that refreshes on an interval so countdowns stay live. */
export function useNow(interval = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(t);
  }, [interval]);
  return now;
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · MenteeDesk` : 'MenteeDesk';
  }, [title]);
}

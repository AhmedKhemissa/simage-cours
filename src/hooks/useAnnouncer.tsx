import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export interface AnnouncerContextValue {
  announce: (message: string, politeness?: 'polite' | 'assertive') => void;
}

const AnnouncerContext = createContext<AnnouncerContextValue | null>(null);

export function AnnouncerProvider({ children }: { children: React.ReactNode }) {
  const [politeMsg, setPoliteMsg] = useState('');
  const [assertiveMsg, setAssertiveMsg] = useState('');

  const announce = useCallback((message: string, politeness: 'polite' | 'assertive' = 'polite') => {
    if (politeness === 'assertive') {
      setAssertiveMsg('');
      window.requestAnimationFrame(() => setAssertiveMsg(message));
    } else {
      setPoliteMsg('');
      window.requestAnimationFrame(() => setPoliteMsg(message));
    }
  }, []);

  const value = useMemo<AnnouncerContextValue>(() => ({ announce }), [announce]);

  return (
    <AnnouncerContext.Provider value={value}>
      {children}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {politeMsg}
      </div>
      <div className="visually-hidden" aria-live="assertive" aria-atomic="true">
        {assertiveMsg}
      </div>
    </AnnouncerContext.Provider>
  );
}

export function useAnnouncer(): AnnouncerContextValue {
  const ctx = useContext(AnnouncerContext);
  if (!ctx) {
    throw new Error('useAnnouncer doit être utilisé à l’intérieur de <AnnouncerProvider>.');
  }
  return ctx;
}

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  HRD_MODE,
  CLIENT_MODE,
  resolveAudienceModeFromHost,
} from '../../lib/audienceMode';

const AudienceModeContext = createContext({
  mode: HRD_MODE,
  isHrdMode: true,
  isClientMode: false,
  setMode: () => {},
  toggleMode: () => {},
});

export const AudienceModeProvider = ({ children }) => {
  const [mode, setModeState] = useState(HRD_MODE);

  // Initialize from current domain/hostname (and optional ?mode= query on localhost)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const resolvedMode = resolveAudienceModeFromHost(
        window.location.hostname,
        window.location.search
      );
      setModeState(resolvedMode);
    }
  }, []);

  // Synchronize data attribute and theme class on <html> and <body>
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.setAttribute('data-audience-mode', mode);

      if (mode === CLIENT_MODE) {
        root.classList.add('client-theme');
        root.classList.remove('hrd-theme');
        document.body.classList.add('client-theme');
        document.body.classList.remove('hrd-theme');
      } else {
        root.classList.add('hrd-theme');
        root.classList.remove('client-theme');
        document.body.classList.add('hrd-theme');
        document.body.classList.remove('client-theme');
      }
    }
  }, [mode]);

  const setMode = (newMode) => {
    if (newMode === CLIENT_MODE || newMode === HRD_MODE) {
      setModeState(newMode);
    }
  };

  const toggleMode = () => {
    setModeState((prev) => (prev === HRD_MODE ? CLIENT_MODE : HRD_MODE));
  };

  const value = {
    mode,
    isHrdMode: mode === HRD_MODE,
    isClientMode: mode === CLIENT_MODE,
    setMode,
    toggleMode,
  };

  return (
    <AudienceModeContext.Provider value={value}>
      {children}
    </AudienceModeContext.Provider>
  );
};

export const useAudienceMode = () => {
  const context = useContext(AudienceModeContext);
  if (!context) {
    throw new Error('useAudienceMode must be used within an AudienceModeProvider');
  }
  return context;
};

export default AudienceModeContext;

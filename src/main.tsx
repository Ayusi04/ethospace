import 'leaflet/dist/leaflet.css';
import { MotionConfig } from 'framer-motion';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

if (typeof window !== 'undefined') {
  const gmpWin = window as unknown as {
    gm_authFailure?: () => void;
    __ethoQuotaHooked?: boolean;
  };
  const previousAuthFailure = gmpWin.gm_authFailure;
  gmpWin.gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    previousAuthFailure?.();
  };

  if (!gmpWin.__ethoQuotaHooked) {
    gmpWin.__ethoQuotaHooked = true;
    const origError = console.error.bind(console);
    console.error = (...args: unknown[]) => {
      try {
        const text = args.map((arg) => String(arg)).join(' ');
        if (
          text.includes('OverQuotaMapError') ||
          text.includes('QuotaExceededError')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      } catch {
        // ignore inspection failures
      }
      origError(...args);
    };
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>
);

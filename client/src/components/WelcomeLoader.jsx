import { useEffect, useState } from 'react';
import BrandLogo from './BrandLogo.jsx';

export default function WelcomeLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1650);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading Krikbuzz Live"
      className="animate-kb-welcome-overlay fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-[#f4f7f6] via-[#ecfdf5] to-[#d1fae5] pointer-events-none"
    >
      <div className="animate-kb-welcome-logo flex flex-col items-center gap-3">
        <BrandLogo className="!h-28 !w-28 sm:!h-36 sm:!w-36 drop-shadow-[0_12px_28px_rgba(5,150,105,0.22)]" />
        <div className="font-display text-lg font-extrabold tracking-tight text-[#064e3b]">
          Krikbuzz <span className="text-emerald-600">Live</span>
        </div>
      </div>
    </div>
  );
}

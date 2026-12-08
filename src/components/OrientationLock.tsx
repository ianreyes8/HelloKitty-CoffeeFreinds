import React, { useEffect, useState } from 'react';

function checkTouchLandscape(): boolean {
  if (typeof window === 'undefined') return false;
  const isLandscape = window.innerWidth > window.innerHeight;
  const isTouchDevice =
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  return isLandscape && isTouchDevice;
}

export const OrientationLock: React.FC = () => {
  const [touchLandscape, setTouchLandscape] = useState<boolean>(() =>
    checkTouchLandscape(),
  );

  useEffect(() => {
    const update = () => setTouchLandscape(checkTouchLandscape());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return (
    <div
      className={`landscape-blocker fixed inset-0 z-50 flex-col items-center justify-center bg-[#FFD1DC] px-6 text-center text-[#5C4033] ${
        touchLandscape ? '!flex' : ''
      }`}
      role="alert"
      aria-live="assertive"
      data-testid="orientation-lock"
    >
      <div className="max-w-sm rounded-3xl border-[3px] border-[#5C4033] bg-[#FFFDD0] px-7 py-6 shadow-[0_8px_0_#5C4033]">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border-[2.5px] border-[#5C4033] bg-white">
          <svg
            viewBox="0 0 48 48"
            className="h-10 w-10 animate-rotate-phone"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="14"
              y="6"
              width="20"
              height="36"
              rx="4"
              fill="#FFD1DC"
              stroke="#5C4033"
              strokeWidth="2.8"
            />
            <rect
              x="17"
              y="11"
              width="14"
              height="24"
              rx="2"
              fill="#FFFFFF"
              stroke="#5C4033"
              strokeWidth="2"
            />
            <circle cx="24" cy="38.5" r="1.8" fill="#5C4033" />
          </svg>
        </div>
        <h2 className="font-display text-xl font-bold text-[#5C4033]">
          ¡Gira tu teléfono en vertical!
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[#8B6554]">
          Kitty&apos;s Sweet Café funciona en modo vertical para que cocines cómodo con una mano.
        </p>
      </div>
    </div>
  );
};

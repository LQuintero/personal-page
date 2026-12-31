'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

export default function ParticleScripts() {
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [sketchLoaded, setSketchLoaded] = useState(false);

  useEffect(() => {
    setMotionAllowed(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  if (!motionAllowed) return null;

  return (
    <>
      <Script
        src="/particles/sketch.min.js"
        strategy="afterInteractive"
        onLoad={() => setSketchLoaded(true)}
      />
      {sketchLoaded && (
        <Script
          src="/particles/particles.js"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}

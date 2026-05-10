"use client";

import { DotLottieReact } from '@lottiefiles/dotlottie-react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen w-full items-center justify-center bg-[#F8F9FA]/80 backdrop-blur-md">
      <div className="flex flex-col items-center gap-4">
        <div className="h-40 w-40">
          <DotLottieReact
            src="/loading.json"
            loop
            autoplay
          />
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500 animate-pulse">
          Cargando...
        </p>
      </div>
    </div>
  );
}

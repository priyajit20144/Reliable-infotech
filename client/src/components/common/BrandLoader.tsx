import React from 'react';
import { Sparkles } from 'lucide-react';

interface BrandLoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export const BrandLoader: React.FC<BrandLoaderProps> = ({
  message = 'Building your digital experience...',
  fullScreen = true,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center ${
        fullScreen ? 'fixed inset-0 bg-[#0B0B0B] z-50' : 'py-20'
      } text-center px-4`}
      role="status"
      aria-live="polite"
    >
      {/* Brand Icon with monochrome obsidian ring */}
      <div className="relative mb-6">
        <div className="w-16 h-16 rounded-2xl bg-[#181818] border border-[#363636] p-2.5 flex items-center justify-center shadow-[0_0_25px_rgba(255,255,255,0.08)] animate-pulse">
          <img
            src="/reliable-symbol.png"
            alt="Reliable InfoTech Logo"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#EEEEEE] flex items-center justify-center animate-bounce border border-[#262626]">
          <Sparkles className="w-3 h-3 text-[#121212]" />
        </div>
      </div>

      {/* Brand Name */}
      <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
        <span>Reliable</span>
        <span className="font-serif italic font-normal text-[#8D8D8D]">InfoTech</span>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181818] text-[#EEEEEE] border border-[#363636]">
          PRO
        </span>
      </h2>
      <p className="text-xs text-[#8D8D8D] mt-1 font-mono tracking-wide">
        Ideas to Digital Reality
      </p>

      {/* Animated Progress Bar */}
      <div className="w-48 h-1 bg-[#181818] border border-[#262626] rounded-full mt-6 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#5D5D5D] via-[#EEEEEE] to-white w-1/2 rounded-full animate-[progress_1.5s_ease-in-out_infinite]" />
      </div>

      {/* Status Message */}
      <p className="text-xs text-[#8D8D8D] mt-4 animate-pulse font-mono">{message}</p>
    </div>
  );
};

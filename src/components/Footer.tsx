import { AudioWaveform } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-obsidian/90 backdrop-blur-lg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-violet-800 flex items-center justify-center shadow-neon-sm">
                <AudioWaveform className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">ShowGo</span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-purple-300/80">Your frequency. Your people.</p>
          </div>
          <p className="max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-right sm:text-5xl lg:text-6xl">
            Find your <span className="bg-gradient-to-r from-purple-300 via-fuchsia-300 to-cyan-200 bg-clip-text text-transparent">next favorite night.</span>
          </p>
        </div>
        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <p>© 2026 ShowGo Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

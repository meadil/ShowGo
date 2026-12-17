import { useEffect, useRef } from 'react';
import { ArrowRight, Play } from 'lucide-react';

interface Wave {
  amp: number;
  freq: number;
  speed: number;
  color: string;
  lineWidth: number;
  yOffset: number;
}

const WAVES: Wave[] = [
  { amp: 48, freq: 0.005, speed: 0.018, color: 'rgba(168, 85, 247, 0.55)', lineWidth: 2.2, yOffset: 0 },
  { amp: 34, freq: 0.008, speed: -0.014, color: 'rgba(192, 132, 252, 0.35)', lineWidth: 1.6, yOffset: 15 },
  { amp: 60, freq: 0.0038, speed: 0.011, color: 'rgba(126, 34, 206, 0.45)', lineWidth: 2.5, yOffset: -18 },
  { amp: 24, freq: 0.011, speed: 0.024, color: 'rgba(216, 180, 254, 0.22)', lineWidth: 1.2, yOffset: 6 },
];

function SoundWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let phase = 0;
    let raf = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const centerY = height * 0.54;

      WAVES.forEach((wave) => {
        ctx.beginPath();
        ctx.lineWidth = wave.lineWidth;
        ctx.strokeStyle = wave.color;
        ctx.shadowBlur = 18;
        ctx.shadowColor = 'rgba(168, 85, 247, 0.65)';

        for (let x = 0; x <= width; x += 4) {
          // Taper amplitude smoothly toward screen edges
          const edgeFade = Math.sin((x / width) * Math.PI);
          const y =
            centerY +
            wave.yOffset +
            Math.sin(x * wave.freq + phase * (wave.speed * 55)) * wave.amp * edgeFade +
            Math.cos(x * wave.freq * 1.6 - phase * 0.8) * wave.amp * 0.28 * edgeFade;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      phase += 0.025;
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
    />
  );
}

interface HeroProps {
  onJoinNow: () => void;
}

export default function Hero({ onJoinNow }: HeroProps) {
  return (
    <section className="relative min-h-[88vh] flex items-center justify-center pt-28 pb-16 overflow-hidden">
      <SoundWaveCanvas />

      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-obsidian via-obsidian/80 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 backdrop-blur-md mb-8 shadow-neon-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-light animate-pulse" />
          <span className="font-mono text-xs font-medium tracking-wide text-purple-200 uppercase">
            420+ Live Shows This Weekend
          </span>
        </div>

        <h1 className="font-display font-extrabold text-5xl sm:text-6xl md:text-7xl tracking-tight leading-[1.06] mb-6 text-gradient">
          Discover Music Events
        </h1>

        <p className="max-w-xl mx-auto text-base sm:text-lg text-zinc-400 leading-relaxed mb-10 font-light">
          Experience underground warehouse sets, rooftop indie sessions, and sold-out
          arena tours curated for the night owls. Real-time updates, zero friction.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onJoinNow}
            className="btn-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-neon-md hover:shadow-neon-lg transition-all hover:scale-[1.02] active:scale-[0.99]"
          >
            <span>Join the movement</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#events"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl text-base font-medium text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-purple-500/40 backdrop-blur-md transition-all"
          >
            <Play className="w-4 h-4 text-purple-400 fill-purple-400" />
            <span>Preview Weekend Vibe</span>
          </a>
        </div>

        <div className="mt-14 pt-8 border-t border-white/[0.07] max-w-2xl mx-auto grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="font-mono text-xl sm:text-2xl font-semibold text-white">120K+</div>
            <div className="text-xs text-zinc-500 mt-1">Active Listeners</div>
          </div>
          <div className="border-x border-white/[0.07]">
            <div className="font-mono text-xl sm:text-2xl font-semibold text-purple-300">850+</div>
            <div className="text-xs text-zinc-500 mt-1">Partner Venues</div>
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-semibold text-white">0%</div>
            <div className="text-xs text-zinc-500 mt-1">Processing Fees</div>
          </div>
        </div>
      </div>
    </section>
  );
}

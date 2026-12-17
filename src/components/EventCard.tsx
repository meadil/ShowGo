import { useEffect, useRef } from 'react';
import { ArrowUpRight, Calendar, Clock, MapPin } from 'lucide-react';
import type { ShowEvent } from '@/types';

interface EventCardProps {
  event: ShowEvent;
  index: number;
  onAction: (event: ShowEvent) => void;
}

export default function EventCard({ event, index, onAction }: EventCardProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={ref}
      className="reveal-item glass-card rounded-3xl overflow-hidden group flex flex-col md:flex-row"
      style={{ transitionDelay: `${(index % 6) * 60}ms` }}
    >
      {/* Event image — left side on desktop, top on mobile */}
      <div className="relative w-full md:w-[300px] lg:w-[340px] h-56 md:h-auto shrink-0 overflow-hidden bg-zinc-900">
        {event.image && (
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/60 via-purple-600/10 to-transparent mix-blend-multiply group-hover:opacity-75 transition-opacity" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0F0F14]/80" />

      </div>

      {/* Event details — right side */}
      <div className="flex-1 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-purple-500/15 text-purple-300 border border-purple-500/35">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-light" />
              {event.category}
            </span>
            <span className="font-mono text-xs font-medium text-purple-200/90 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              {new Date(`${event.date}T00:00:00`).toLocaleDateString(undefined, {
                weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
              })}
            </span>
          </div>

          <h3 className="font-display font-bold text-xl sm:text-2xl text-white group-hover:text-purple-200 transition-colors leading-snug mb-2">
            {event.title}
          </h3>

          <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">
            {event.description || 'More event details coming soon.'}
          </p>
        </div>

        <div className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span className="truncate">
                <strong className="text-white font-medium">{event.location}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-zinc-400">
              <Clock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span>{event.time.slice(0, 5)}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <span className="text-purple-400 shrink-0">Hosted by</span>
              <span className="truncate">{event.organizer}</span>
            </div>
          </div>

          <button
            onClick={() => onAction(event)}
            className="btn-glow shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-white/[0.06] hover:bg-gradient-to-r hover:from-purple-600 hover:to-violet-600 border border-white/15 hover:border-purple-400/50 hover:shadow-neon-sm transition-all"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

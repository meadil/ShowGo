import { useEffect } from 'react';
import { Calendar, Clock, MapPin, Music2, X } from 'lucide-react';
import type { ShowEvent } from '@/types';

interface EventDetailsModalProps {
  event: ShowEvent | null;
  onClose: () => void;
}

export default function EventDetailsModal({ event, onClose }: EventDetailsModalProps) {
  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-[100] modal-backdrop flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
    >
      <div className="w-full max-w-lg glass-card rounded-3xl overflow-hidden shadow-neon-lg border border-purple-500/30">
        {/* Hero image */}
        <div className="relative h-48 sm:h-56 bg-zinc-900">
          {event.image && (
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C10] via-transparent to-transparent" />
          <button
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-3 right-3 p-2 rounded-xl bg-obsidian/80 border border-white/15 text-zinc-300 hover:text-white hover:border-purple-400/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-purple-500/20 text-purple-200 border border-purple-400/40 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-light" />
            {event.category}
          </span>
        </div>

        {/* Details */}
        <div className="p-5 sm:p-7">
          <h3 className="font-display font-bold text-2xl text-white leading-snug mb-2">
            {event.title}
          </h3>
          <p className="text-sm text-zinc-400 leading-relaxed mb-5">
            {event.description || 'More event details coming soon.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
              <MapPin className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Location
                </p>
                <p className="text-sm text-white font-medium">{event.location}</p>
                <p className="text-xs text-zinc-400">Organized by {event.organizer}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
              <Calendar className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Date &amp; Time
                </p>
                <p className="text-sm text-white font-medium">
                  {new Date(`${event.date}T00:00:00`).toLocaleDateString(undefined, {
                    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
                  })}
                </p>
                <p className="text-xs text-zinc-400 font-mono flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-purple-400" />
                  {event.time.slice(0, 5)}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-glow w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 shadow-neon-sm hover:shadow-neon-md transition-all"
          >
            <Music2 className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>
    </div>
  );
}

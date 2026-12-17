import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Music2, Pencil, Trash2, UsersRound, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ShowEvent } from '@/types';

interface EventDetailsModalProps {
  event: ShowEvent | null;
  onClose: () => void;
  onEdit: (event: ShowEvent) => void;
  onDelete: () => Promise<void>;
  canManageEvent: boolean;
  canAttend: boolean;
  isAttending: boolean;
  onToggleAttendance: () => void;
  onJoinToAttend: () => void;
}

export default function EventDetailsModal({ event, onClose, onEdit, onDelete, canManageEvent, canAttend, isAttending, onToggleAttendance, onJoinToAttend }: EventDetailsModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [attendeeCount, setAttendeeCount] = useState<number | null>(null);
  const [isLoadingAttendeeCount, setIsLoadingAttendeeCount] = useState(false);

  useEffect(() => {
    if (!event || !supabase) {
      setAttendeeCount(null);
      setIsLoadingAttendeeCount(false);
      return;
    }

    let isCurrentRequest = true;
    setAttendeeCount(null);
    setIsLoadingAttendeeCount(true);
    void supabase.rpc('get_event_attendee_count', { p_event_id: event.id }).then(({ data, error }) => {
      if (!isCurrentRequest) return;
      setAttendeeCount(error ? null : Number(data ?? 0));
      setIsLoadingAttendeeCount(false);
    });

    return () => {
      isCurrentRequest = false;
    };
  }, [event?.id, isAttending]);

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

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete();
    } finally {
      setIsDeleting(false);
    }
  };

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
          <p className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-zinc-400" aria-live="polite">
            <UsersRound className="h-3.5 w-3.5 text-purple-300" />
            {attendeeCount === null
              ? isLoadingAttendeeCount ? 'Loading attendee count…' : 'Attendee count unavailable'
              : `${attendeeCount} ${attendeeCount === 1 ? 'attendee' : 'attendees'}`}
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
            {canAttend && (
              <button type="button" onClick={onToggleAttendance} className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/15 px-4 py-2.5 text-sm font-semibold text-purple-100 transition hover:bg-purple-500/25">
                {isAttending ? 'Cancel RSVP' : 'Attend'}
              </button>
            )}
            {!canAttend && (
              <button type="button" onClick={onJoinToAttend} className="inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-200 transition hover:border-sky-300/50 hover:bg-sky-500/25">
                Join to attend
              </button>
            )}
            {canManageEvent && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 transition hover:border-rose-400/50 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onEdit(event)}
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/15 px-4 py-2.5 text-sm font-semibold text-purple-100 transition hover:border-purple-300/60 hover:bg-purple-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
              </div>
            )}
            </div>
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.1] hover:text-white"
            >
              <Music2 className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

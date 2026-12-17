import { type FormEvent, useEffect, useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';

interface CreateEventModalProps {
  onClose: () => void;
}

const inputClassName =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20';
const labelClassName = 'mb-2 block text-sm font-medium text-zinc-200';

export default function CreateEventModal({ onClose }: CreateEventModalProps) {
  const [previewSubmitted, setPreviewSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPreviewSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[120] modal-backdrop flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-event-title"
    >
      <section className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-card rounded-3xl border border-purple-500/25 shadow-neon-lg">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#101017]/95 px-5 py-5 backdrop-blur-xl sm:px-7">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1 text-xs font-mono uppercase tracking-wider text-purple-200">
              <CalendarPlus className="h-3.5 w-3.5" />
              Community listing
            </div>
            <h2 id="create-event-title" className="font-display text-2xl font-bold text-white">
              Create an event
            </h2>
            <p className="mt-1 text-sm text-zinc-400">Share the details so people can find your show.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create event form"
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:border-purple-400/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-6 sm:px-7">
          <div>
            <label htmlFor="event-title" className={labelClassName}>Event title *</label>
            <input id="event-title" name="title" required maxLength={120} className={inputClassName} placeholder="e.g. Rooftop Indie Sessions" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="event-date" className={labelClassName}>Date *</label>
              <input id="event-date" name="date" type="date" required className={`${inputClassName} [color-scheme:dark]`} />
            </div>
            <div>
              <label htmlFor="event-time" className={labelClassName}>Start time *</label>
              <input id="event-time" name="time" type="time" required className={`${inputClassName} [color-scheme:dark]`} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="event-location" className={labelClassName}>Location *</label>
              <input id="event-location" name="location" required maxLength={160} className={inputClassName} placeholder="City, state, or venue address" />
            </div>
            <div>
              <label htmlFor="event-organizer" className={labelClassName}>Organizer *</label>
              <input id="event-organizer" name="organizer" required maxLength={120} className={inputClassName} placeholder="Organizer or host name" />
            </div>
          </div>

          <div>
            <label htmlFor="event-category" className={labelClassName}>Category *</label>
            <select id="event-category" name="category" required defaultValue="" className={`${inputClassName} [color-scheme:dark]`}>
              <option value="" disabled>Select a category</option>
              <option>Electronic</option>
              <option>Indie</option>
              <option>Hip-Hop</option>
              <option>Rock</option>
              <option>Jazz</option>
              <option>Live DJ</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="event-description" className={labelClassName}>Description <span className="font-normal text-zinc-500">(optional)</span></label>
            <textarea id="event-description" name="description" rows={4} maxLength={1000} className={`${inputClassName} resize-y`} placeholder="Tell people what to expect at your event." />
          </div>

          <div>
            <label htmlFor="event-image" className={labelClassName}>Image URL <span className="font-normal text-zinc-500">(optional)</span></label>
            <input id="event-image" name="image" type="url" className={inputClassName} placeholder="https://example.com/event-image.jpg" />
          </div>

          <p className="text-xs text-zinc-500">UI preview only. Creating an event is not connected to the database yet.</p>

          {previewSubmitted && (
            <div role="status" className="rounded-xl border border-purple-400/25 bg-purple-500/10 px-4 py-3 text-sm text-purple-100">
              The form looks good, but this event hasn’t been saved. Event submissions will be enabled later.
            </div>
          )}

          <button
            type="submit"
            className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-neon-sm transition-all hover:from-purple-500 hover:to-violet-500 hover:shadow-neon-md"
          >
            <CalendarPlus className="h-4 w-4" />
            Create Event
          </button>
        </form>
      </section>
    </div>
  );
}

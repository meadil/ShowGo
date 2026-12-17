import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { CalendarPlus, ImagePlus, X } from 'lucide-react';

interface CreateEventModalProps {
  onClose: () => void;
}

const inputClassName =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20';
const labelClassName = 'mb-2 block text-sm font-medium text-zinc-200';

export default function CreateEventModal({ onClose }: CreateEventModalProps) {
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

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

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setPreviewSubmitted(false);
    setImageError(null);

    if (file && !file.type.startsWith('image/')) {
      setImageFile(null);
      setImageError('Choose an image file.');
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setImageFile(null);
      setImageError('Choose an image smaller than 5 MB.');
      return;
    }

    setImageFile(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImageError(null);
    setPreviewSubmitted(false);
    if (imageInputRef.current) imageInputRef.current.value = '';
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
            <label htmlFor="event-image" className={labelClassName}>Event image <span className="font-normal text-zinc-500">(optional)</span></label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-7 text-center transition hover:border-purple-400/50 hover:bg-purple-500/[0.04]">
              <ImagePlus className="mb-2 h-6 w-6 text-purple-300" />
              <span className="text-sm font-medium text-zinc-200">Choose an image file</span>
              <span className="mt-1 text-xs text-zinc-500">PNG, JPG, GIF, or WebP · up to 5 MB</span>
              <input
                ref={imageInputRef}
                id="event-image"
                name="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
            {imageError && <p role="alert" className="mt-2 text-sm text-rose-300">{imageError}</p>}
            {imagePreview && imageFile && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-white/10">
                <img src={imagePreview} alt={`Preview of ${imageFile.name}`} className="max-h-56 w-full object-cover" />
                <div className="flex items-center justify-between gap-3 bg-white/[0.04] px-4 py-3">
                  <span className="truncate text-xs text-zinc-300">{imageFile.name}</span>
                  <button type="button" onClick={removeImage} className="shrink-0 text-xs font-medium text-purple-300 hover:text-white">
                    Remove image
                  </button>
                </div>
              </div>
            )}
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

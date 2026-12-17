import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ShowEvent } from '@/types';

interface EditEventModalProps {
  event: ShowEvent;
  onClose: () => void;
  onUpdated: (event: ShowEvent) => void;
}

const IMAGE_BUCKET = 'event-images';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
const CATEGORIES = ['Electronic', 'Indie', 'Hip-Hop', 'Rock', 'Jazz', 'Live DJ', 'Other'];
const inputClassName =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20';
const labelClassName = 'mb-2 block text-sm font-medium text-zinc-200';

export default function EditEventModal({ event, onClose, onUpdated }: EditEventModalProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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
    const onKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape' && !isSaving) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isSaving, onClose]);

  const handleImageChange = (changeEvent: ChangeEvent<HTMLInputElement>) => {
    const file = changeEvent.target.files?.[0] ?? null;
    setImageError(null);
    setSubmitError(null);

    if (file && !IMAGE_EXTENSIONS[file.type]) {
      setImageFile(null);
      setImageError('Choose a JPG, PNG, GIF, or WebP image.');
      return;
    }
    if (file && file.size > MAX_IMAGE_SIZE) {
      setImageFile(null);
      setImageError('Choose an image smaller than 5 MB.');
      return;
    }

    setImageFile(file);
    if (file) setRemoveCurrentImage(false);
  };

  const clearImage = () => {
    setImageFile(null);
    setRemoveCurrentImage(true);
    setImageError(null);
    setSubmitError(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    setSubmitError(null);

    if (imageError) {
      setSubmitError(imageError);
      return;
    }
    if (!supabase) {
      setSubmitError('Event editing is unavailable because the database is not configured.');
      return;
    }

    const formData = new FormData(submitEvent.currentTarget);
    const title = String(formData.get('title') ?? '').trim();
    const date = String(formData.get('date') ?? '');
    const time = String(formData.get('time') ?? '');
    const location = String(formData.get('location') ?? '').trim();
    const organizer = String(formData.get('organizer') ?? '').trim();
    const category = String(formData.get('category') ?? '');
    const description = String(formData.get('description') ?? '').trim();

    setIsSaving(true);
    try {
      let imageUrl = removeCurrentImage ? null : event.image;

      if (imageFile) {
        const extension = IMAGE_EXTENSIONS[imageFile.type];
        if (!extension) throw new Error('Choose a JPG, PNG, GIF, or WebP image.');
        if (imageFile.size > MAX_IMAGE_SIZE) throw new Error('Choose an image smaller than 5 MB.');

        const filePath = `${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from(IMAGE_BUCKET)
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            contentType: imageFile.type,
            upsert: false,
          });
        if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`);

        imageUrl = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(filePath).data.publicUrl;
      }

      const { data, error } = await supabase
        .from('events')
        .update({
          title,
          date,
          time,
          location,
          organizer,
          description: description || null,
          category,
          image: imageUrl,
        })
        .eq('id', event.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      if (!data) throw new Error('The database did not return the updated event.');
      onUpdated(data as ShowEvent);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not update the event. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const currentImage = imagePreview ?? (!removeCurrentImage ? event.image : null);

  return (
    <div
      className="fixed inset-0 z-[130] modal-backdrop flex items-center justify-center p-4"
      onClick={(clickEvent) => {
        if (!isSaving && clickEvent.target === clickEvent.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-event-title"
    >
      <section className="no-scrollbar w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-card rounded-3xl border border-purple-500/25 shadow-neon-lg">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#101017]/95 px-5 py-5 backdrop-blur-xl sm:px-7">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1 text-xs font-mono uppercase tracking-wider text-purple-200">
              <Pencil className="h-3.5 w-3.5" />
              Event details
            </div>
            <h2 id="edit-event-title" className="font-display text-2xl font-bold text-white">Edit event</h2>
            <p className="mt-1 text-sm text-zinc-400">Update the event information.</p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close edit event form"
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:border-purple-400/40 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-6 sm:px-7">
          <div>
            <label htmlFor="edit-event-title-input" className={labelClassName}>Event title *</label>
            <input id="edit-event-title-input" name="title" required maxLength={120} defaultValue={event.title} className={inputClassName} />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-event-date" className={labelClassName}>Date *</label>
              <input id="edit-event-date" name="date" type="date" required defaultValue={event.date} className={`${inputClassName} [color-scheme:dark]`} />
            </div>
            <div>
              <label htmlFor="edit-event-time" className={labelClassName}>Start time *</label>
              <input id="edit-event-time" name="time" type="time" required defaultValue={event.time.slice(0, 5)} className={`${inputClassName} [color-scheme:dark]`} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-event-location" className={labelClassName}>Location *</label>
              <input id="edit-event-location" name="location" required maxLength={160} defaultValue={event.location} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="edit-event-organizer" className={labelClassName}>Organizer *</label>
              <input id="edit-event-organizer" name="organizer" required maxLength={120} defaultValue={event.organizer} className={inputClassName} />
            </div>
          </div>

          <div>
            <label htmlFor="edit-event-category" className={labelClassName}>Category *</label>
            <select id="edit-event-category" name="category" required defaultValue={event.category} className={`${inputClassName} [color-scheme:dark]`}>
              {!CATEGORIES.includes(event.category) && <option>{event.category}</option>}
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="edit-event-description" className={labelClassName}>Description <span className="font-normal text-zinc-500">(optional)</span></label>
            <textarea id="edit-event-description" name="description" rows={4} maxLength={1000} defaultValue={event.description ?? ''} className={`${inputClassName} resize-y`} />
          </div>

          <div>
            <label htmlFor="edit-event-image" className={labelClassName}>Event image <span className="font-normal text-zinc-500">(optional)</span></label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-6 text-center transition hover:border-purple-400/50 hover:bg-purple-500/[0.04]">
              <ImagePlus className="mb-2 h-6 w-6 text-purple-300" />
              <span className="text-sm font-medium text-zinc-200">Choose a replacement image</span>
              <span className="mt-1 text-xs text-zinc-500">PNG, JPG, GIF, or WebP · up to 5 MB</span>
              <input
                ref={imageInputRef}
                id="edit-event-image"
                name="image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
            {imageError && <p role="alert" className="mt-2 text-sm text-rose-300">{imageError}</p>}
            {currentImage && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-white/10">
                <img src={currentImage} alt="Event image preview" className="max-h-56 w-full object-cover" />
                <div className="flex items-center justify-between gap-3 bg-white/[0.04] px-4 py-3">
                  <span className="truncate text-xs text-zinc-300">
                    {imageFile?.name ?? (removeCurrentImage ? '' : 'Current event image')}
                  </span>
                  <button type="button" onClick={clearImage} className="shrink-0 text-xs font-medium text-purple-300 hover:text-white">
                    Remove image
                  </button>
                </div>
              </div>
            )}
            {!currentImage && removeCurrentImage && (
              <p className="mt-2 text-xs text-zinc-400">The event image will be removed when you save.</p>
            )}
          </div>

          <p className="text-xs text-zinc-500">Changes are saved immediately. Anyone can edit public events while the site has no sign-in.</p>
          {submitError && (
            <div role="alert" className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {submitError}
            </div>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-neon-sm transition-all hover:from-purple-500 hover:to-violet-500 hover:shadow-neon-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Pencil className="h-4 w-4" />
            {isSaving ? 'Saving changes…' : 'Save Changes'}
          </button>
        </form>
      </section>
    </div>
  );
}

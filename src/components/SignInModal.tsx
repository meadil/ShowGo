import { type FormEvent, useEffect, useState } from 'react';
import { ArrowRight, AudioWaveform, X } from 'lucide-react';

interface SignInModalProps {
  onClose: () => void;
}

const inputClassName =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20';
const labelClassName = 'mb-2 block text-sm font-medium text-zinc-200';

export default function SignInModal({ onClose }: SignInModalProps) {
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
      className="fixed inset-0 z-[140] modal-backdrop flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-title"
    >
      <section className="no-scrollbar w-full max-w-md max-h-[90vh] overflow-y-auto glass-card rounded-3xl border border-purple-500/25 shadow-neon-lg">
        <header className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-violet-800 shadow-neon-sm">
              <AudioWaveform className="h-5 w-5 text-white" />
            </div>
            <h2 id="signin-title" className="font-display text-2xl font-bold text-white">
              Welcome back
            </h2>
            <p className="mt-1 text-sm text-zinc-400">Sign in to your ShowGo account.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in form"
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:border-purple-400/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          <div>
            <label htmlFor="signin-email" className={labelClassName}>Email</label>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              className={inputClassName}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="signin-password" className={labelClassName}>Password</label>
            <input
              id="signin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClassName}
              placeholder="Enter your password"
            />
          </div>

          <p className="text-xs text-zinc-500">Sign-in is a UI preview. Authentication isn’t connected yet.</p>

          {previewSubmitted && (
            <div role="status" className="rounded-xl border border-purple-400/25 bg-purple-500/10 px-4 py-3 text-sm text-purple-100">
              Sign-in isn’t connected yet. Your details weren’t sent or saved.
            </div>
          )}

          <button
            type="submit"
            className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-neon-sm transition-all hover:from-purple-500 hover:to-violet-500 hover:shadow-neon-md"
          >
            Sign In
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </section>
    </div>
  );
}

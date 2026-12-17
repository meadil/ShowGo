import { type FormEvent, useEffect, useState } from 'react';
import { ArrowRight, AudioWaveform, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { signInWithGoogle } from '@/lib/auth';

interface JoinSignupModalProps {
  onClose: () => void;
  onSignIn: () => void;
  onAuthenticated: () => void;
}

const inputClassName =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20';
const labelClassName = 'mb-2 block text-sm font-medium text-zinc-200';

export default function JoinSignupModal({ onClose, onSignIn, onAuthenticated }: JoinSignupModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFormMessage(null);
    if (!supabase) {
      setFormError('Authentication is not configured.');
      return;
    }

    const values = new FormData(event.currentTarget);
    const name = String(values.get('name') ?? '').trim();
    const email = String(values.get('email') ?? '').trim();
    const password = String(values.get('password') ?? '');

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) throw error;

      if (data.session) {
        onAuthenticated();
      } else {
        setFormMessage('Check your email for a confirmation link to finish creating your account.');
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not create your account. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setFormMessage(null);
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Google sign-in could not start. Try again.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[140] modal-backdrop flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-signup-title"
    >
      <section className="no-scrollbar w-full max-w-md max-h-[90vh] overflow-y-auto glass-card rounded-3xl border border-purple-500/25 shadow-neon-lg">
        <header className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-violet-800 shadow-neon-sm">
              <AudioWaveform className="h-5 w-5 text-white" />
            </div>
            <h2 id="join-signup-title" className="font-display text-2xl font-bold text-white">
              Join ShowGo
            </h2>
            <p className="mt-1 text-sm text-zinc-400">Create an account to join the music community.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-up form"
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:border-purple-400/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          <div>
            <label htmlFor="signup-name" className={labelClassName}>Name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              className={inputClassName}
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="signup-email" className={labelClassName}>Email</label>
            <input
              id="signup-email"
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
            <label htmlFor="signup-password" className={labelClassName}>Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              className={inputClassName}
              placeholder="At least 8 characters"
            />
          </div>

          {formError && <div role="alert" className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">{formError}</div>}
          {formMessage && <div role="status" className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">{formMessage}</div>}

          <button
            type="submit"
            disabled={isSubmitting || isGoogleLoading}
            className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-neon-sm transition-all hover:from-purple-500 hover:to-violet-500 hover:shadow-neon-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Creating account…' : 'Create Account'}
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
          <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-zinc-500">
            <span className="h-px flex-1 bg-white/10" />or<span className="h-px flex-1 bg-white/10" />
          </div>
          <button
            type="button"
            disabled={isSubmitting || isGoogleLoading}
            onClick={() => void handleGoogleSignIn()}
            className="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:border-white/20 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="font-display text-lg font-bold text-blue-400">G</span>
            {isGoogleLoading ? 'Connecting to Google…' : 'Continue with Google'}
          </button>
          <p className="text-center text-sm text-zinc-400">
            Or sign in to your account{' '}
            <button type="button" onClick={onSignIn} className="font-semibold text-blue-400 transition hover:text-blue-300">
              Sign in
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}

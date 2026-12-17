import { supabase } from '@/lib/supabase';

export async function signInWithGoogle() {
  if (!supabase) throw new Error('Authentication is not configured.');

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });

  if (error) throw error;
}

import { useState } from 'react';
import { CalendarDays, UserRound } from 'lucide-react';
import EventCard from '@/components/EventCard';
import type { ShowEvent } from '@/types';
import type { User } from '@supabase/supabase-js';

interface ProfilePageProps {
  user: User;
  attendingEvents: ShowEvent[];
  createdEvents: ShowEvent[];
  loading: boolean;
  onEventSelect: (event: ShowEvent) => void;
}

export default function ProfilePage({ user, attendingEvents, createdEvents, loading, onEventSelect }: ProfilePageProps) {
  const [tab, setTab] = useState<'attending' | 'created'>('attending');
  const name = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email?.split('@')[0] ?? 'ShowGo member');
  const events = tab === 'attending' ? attendingEvents : createdEvents;

  return (
    <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-28">
      <section className="mb-12 flex items-center gap-4 sm:gap-6">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-teal-400 text-2xl font-bold text-[#071116] sm:h-20 sm:w-20">
          {name.charAt(0).toUpperCase() || <UserRound />}
        </div>
        <div className="min-w-0">
          <p className="mb-1 font-mono text-xs uppercase tracking-widest text-purple-300">Your profile</p>
          <h1 className="truncate font-display text-2xl font-bold text-white sm:text-3xl">{name}</h1>
          <p className="truncate text-sm text-zinc-400">{user.email}</p>
        </div>
      </section>

      <div className="mb-8 grid grid-cols-2 rounded-xl bg-purple-950/70 p-1">
        <button onClick={() => setTab('attending')} className={`rounded-lg px-4 py-3 text-sm font-medium transition ${tab === 'attending' ? 'bg-purple-600 text-white shadow-neon-sm' : 'text-zinc-300 hover:text-white'}`}>
          Attending
        </button>
        <button onClick={() => setTab('created')} className={`rounded-lg px-4 py-3 text-sm font-medium transition ${tab === 'created' ? 'bg-purple-600 text-white shadow-neon-sm' : 'text-zinc-300 hover:text-white'}`}>
          Created
        </button>
      </div>

      {loading ? (
        <div className="glass-card rounded-3xl py-16 text-center text-zinc-400">Loading your events…</div>
      ) : events.length ? (
        <div className="flex flex-col gap-5">
          {events.map((event, index) => <EventCard key={event.id} event={event} index={index} onAction={onEventSelect} />)}
        </div>
      ) : (
        <div className="glass-card rounded-3xl py-16 text-center">
          <CalendarDays className="mx-auto mb-3 h-9 w-9 text-purple-300" />
          <h2 className="font-display text-lg font-semibold text-white">{tab === 'attending' ? 'No events yet' : 'You haven’t created any events yet'}</h2>
          <p className="mt-2 text-sm text-zinc-400">{tab === 'attending' ? 'Events you RSVP to will appear here.' : 'Events you create will appear here.'}</p>
        </div>
      )}
    </main>
  );
}

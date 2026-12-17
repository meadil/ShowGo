import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Disc3 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import EventCard from '@/components/EventCard';
import EventDetailsModal from '@/components/EventDetailsModal';
import CreateEventModal from '@/components/CreateEventModal';
import EditEventModal from '@/components/EditEventModal';
import JoinSignupModal from '@/components/JoinSignupModal';
import SignInModal from '@/components/SignInModal';
import ProfilePage from '@/components/ProfilePage';
import Footer from '@/components/Footer';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import type { ShowEvent } from '@/types';

export default function App() {
  const [events, setEvents] = useState<ShowEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [toast, setToast] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<ShowEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<ShowEvent | null>(null);
  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [joinSignupOpen, setJoinSignupOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<'events' | 'profile'>('events');
  const [attendingEvents, setAttendingEvents] = useState<ShowEvent[]>([]);
  const [createdEvents, setCreatedEvents] = useState<ShowEvent[]>([]);
  const [attendingIds, setAttendingIds] = useState<Set<string>>(new Set());
  const [profileLoading, setProfileLoading] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        const user = data.session?.user ?? null;
        setAuthUser(user);
        if (user) setActivePage('profile');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);
      setActivePage(user ? 'profile' : 'events');
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authUser || !supabase) {
      setAttendingEvents([]);
      setCreatedEvents([]);
      setAttendingIds(new Set());
      setProfileLoading(false);
      return;
    }

    let cancelled = false;
    setProfileLoading(true);
    void Promise.all([
      supabase.from('events').select('*').eq('created_by', authUser.id).order('date'),
      supabase.from('event_attendees').select('event_id,event:events(*)').eq('user_id', authUser.id),
    ]).then(([createdResult, attendingResult]) => {
      if (cancelled) return;
      if (createdResult.error || attendingResult.error) {
        showToast('Could not load your profile events. Check the Supabase policies.');
      } else {
        setCreatedEvents((createdResult.data ?? []) as ShowEvent[]);
        const rows = (attendingResult.data ?? []) as Array<{ event_id: string; event: ShowEvent | null }>;
        setAttendingEvents(rows.flatMap((row) => row.event ? [row.event] : []));
        setAttendingIds(new Set(rows.map((row) => row.event_id)));
      }
      setProfileLoading(false);
    });
    return () => { cancelled = true; };
  }, [authUser, showToast]);

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast(`Could not sign out: ${error.message}`);
      return;
    }
    showToast('Signed out');
  };

  const userName = authUser
    ? String(authUser.user_metadata?.full_name ?? authUser.user_metadata?.name ?? authUser.email?.split('@')[0] ?? 'Account')
    : null;

  const deleteSelectedEvent = async () => {
    if (!selectedEvent) return;
    const eventToDelete = selectedEvent;
    const confirmed = window.confirm(`Delete “${eventToDelete.title}”? This cannot be undone.`);
    if (!confirmed) return;
    if (!supabase) {
      showToast('Event deletion is unavailable because the database is not configured.');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventToDelete.id)
        .select('id')
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) throw new Error('No event row was deleted. Check the database permissions.');

      setEvents((currentEvents) => currentEvents.filter((event) => event.id !== eventToDelete.id));
      setCreatedEvents((currentEvents) => currentEvents.filter((event) => event.id !== eventToDelete.id));
      setAttendingEvents((currentEvents) => currentEvents.filter((event) => event.id !== eventToDelete.id));
      setSelectedEvent(null);
      showToast('Event deleted');
    } catch (error) {
      showToast(error instanceof Error ? `Could not delete event: ${error.message}` : 'Could not delete event.');
    }
  };

  const toggleAttendance = async (event: ShowEvent) => {
    if (!authUser || !supabase) return;
    const currentlyAttending = attendingIds.has(event.id);
    const result = currentlyAttending
      ? await supabase.from('event_attendees').delete().eq('event_id', event.id).eq('user_id', authUser.id)
      : await supabase.from('event_attendees').insert({ event_id: event.id, user_id: authUser.id });
    if (result.error) {
      showToast(`Could not update RSVP: ${result.error.message}`);
      return;
    }

    setAttendingIds((current) => {
      const next = new Set(current);
      if (currentlyAttending) next.delete(event.id);
      else next.add(event.id);
      return next;
    });
    setAttendingEvents((current) => currentlyAttending
      ? current.filter((item) => item.id !== event.id)
      : [...current, event].sort((a, b) => a.date.localeCompare(b.date)));
    showToast(currentlyAttending ? 'RSVP cancelled' : 'You’re attending this event');
  };

  const showEventsPage = () => {
    setActivePage('events');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('events')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .order('date', { ascending: true });
        if (cancelled) return;
        if (error) {
          setLoadError('We couldn\'t load events right now. Please try again later.');
          setLoading(false);
          return;
        }
        setEvents(data ?? []);
        setLoading(false);
      } catch {
        if (cancelled) return;
        setLoadError('We couldn\'t connect to events right now. Please try again later.');
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? events
        : events.filter((ev) => ev.category === activeCategory),
    [events, activeCategory]
  );
  const filters = useMemo(
    () => ['All', ...new Set(events.map((event) => event.category).filter(Boolean))],
    [events]
  );

  return (
    <div className="antialiased selection:bg-purple-500/30 selection:text-purple-200">
      {/* Background Ambient Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern" />
        <div className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-purple-600/15 blur-[130px]" />
        <div className="absolute top-[45%] -left-[15%] w-[500px] h-[500px] rounded-full bg-violet-700/10 blur-[140px]" />
        <div className="absolute bottom-[10%] -right-[10%] w-[500px] h-[500px] rounded-full bg-fuchsia-700/10 blur-[140px]" />
      </div>

      <Navbar
        onCreateEvent={() => setCreateEventOpen(true)}
        onJoinNow={() => setJoinSignupOpen(true)}
        onShowEvents={showEventsPage}
        onShowProfile={() => setActivePage('profile')}
        activePage={activePage}
        userName={userName}
        onSignOut={() => void signOut()}
      />

      {!authUser && activePage === 'events' && <Hero onJoinNow={() => setJoinSignupOpen(true)} />}

      {activePage === 'events' ? <main id="events" className={`relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 scroll-mt-28 ${authUser ? 'pt-32' : ''}`}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              {authUser ? 'Upcoming Events' : 'Upcoming Live Events'}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>
              Showing {filtered.length} event{filtered.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="sticky top-[88px] z-30 py-3 -mx-4 px-4 sm:mx-0 sm:px-0 bg-obsidian/80 backdrop-blur-xl sm:bg-transparent sm:backdrop-blur-none mb-8">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {filters.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={[
                    'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border',
                    active
                      ? 'bg-purple-600 text-white shadow-neon-sm border-purple-400/50'
                      : 'bg-white/[0.04] text-zinc-400 hover:text-white border-white/10 hover:border-purple-500/40',
                  ].join(' ')}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-20 glass-card rounded-3xl">
            <Disc3 className="w-10 h-10 text-purple-400 mx-auto mb-3 animate-spin" />
            <h3 className="font-display font-semibold text-lg text-white">Loading events...</h3>
            <p className="text-sm text-zinc-400 mt-1">Fetching the latest lineup for you.</p>
          </div>
        )}

        {/* Optional database setup state */}
        {!loading && !isSupabaseConfigured && (
          <div className="text-center py-20 glass-card rounded-3xl">
            <Disc3 className="w-10 h-10 text-purple-400 mx-auto mb-3" />
            <h3 className="font-display font-semibold text-lg text-white">ShowGo is ready</h3>
            <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
              Events aren’t connected yet. The site is working, and event listings will appear here
              after the database is set up.
            </p>
          </div>
        )}

        {/* Error state */}
        {!loading && loadError && (
          <div className="text-center py-20 glass-card rounded-3xl">
            <Disc3 className="w-10 h-10 text-purple-400 mx-auto mb-3" />
            <h3 className="font-display font-semibold text-lg text-white">Something went wrong</h3>
            <p className="text-sm text-zinc-400 mt-1">{loadError}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && isSupabaseConfigured && !loadError && filtered.length === 0 && (
          <div className="text-center py-20 glass-card rounded-3xl">
            <Disc3 className="w-10 h-10 text-purple-400 mx-auto mb-3" />
            <h3 className="font-display font-semibold text-lg text-white">
              {events.length === 0 ? 'No events published yet' : 'No events match your filter'}
            </h3>
            {events.length === 0 ? (
              <p className="text-sm text-zinc-400 mt-1">New events will show up here when they’re added.</p>
            ) : (
              <>
                <p className="text-sm text-zinc-400 mt-1 mb-5">Try switching categories.</p>
                <button
                  onClick={() => setActiveCategory('All')}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors"
                >
                  Show All Events
                </button>
              </>
            )}
          </div>
        )}

        {/* Event cards — image on the left side */}
        {!loading && !loadError && (
          <div className="flex flex-col gap-5">
            {filtered.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                onAction={(ev) => setSelectedEvent(ev)}
              />
            ))}
          </div>
        )}
      </main> : authUser ? <ProfilePage
        user={authUser}
        attendingEvents={attendingEvents}
        createdEvents={createdEvents}
        loading={profileLoading}
        onEventSelect={setSelectedEvent}
      /> : null}

      <Footer />

      <EventDetailsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        canManageEvent={Boolean(authUser && selectedEvent?.created_by === authUser.id)}
        canAttend={Boolean(authUser)}
        isAttending={Boolean(selectedEvent && attendingIds.has(selectedEvent.id))}
        onToggleAttendance={() => { if (selectedEvent) void toggleAttendance(selectedEvent); }}
        onJoinToAttend={() => {
          setSelectedEvent(null);
          setJoinSignupOpen(true);
        }}
        onEdit={(event) => {
          setSelectedEvent(null);
          setEditingEvent(event);
        }}
        onDelete={deleteSelectedEvent}
      />

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onUpdated={(updatedEvent) => {
            setEvents((currentEvents) =>
              currentEvents
                .map((event) => event.id === updatedEvent.id ? updatedEvent : event)
                .sort((a, b) => a.date.localeCompare(b.date))
            );
            setCreatedEvents((currentEvents) => currentEvents.map((event) => event.id === updatedEvent.id ? updatedEvent : event));
            setAttendingEvents((currentEvents) => currentEvents.map((event) => event.id === updatedEvent.id ? updatedEvent : event));
            setActiveCategory('All');
            setEditingEvent(null);
            showToast('Event updated');
          }}
        />
      )}

      {createEventOpen && (
        <CreateEventModal
          userId={authUser!.id}
          organizerName={userName ?? 'ShowGo member'}
          onClose={() => setCreateEventOpen(false)}
          onCreated={(event) => {
            setActiveCategory('All');
            setEvents((currentEvents) =>
              [...currentEvents, event].sort((a, b) => a.date.localeCompare(b.date))
            );
            setCreatedEvents((currentEvents) => [...currentEvents, event].sort((a, b) => a.date.localeCompare(b.date)));
            setCreateEventOpen(false);
            showToast('Event created successfully');
          }}
        />
      )}

      {joinSignupOpen && (
        <JoinSignupModal
          onClose={() => setJoinSignupOpen(false)}
          onAuthenticated={() => {
            setJoinSignupOpen(false);
            showToast('Account created and signed in');
          }}
          onSignIn={() => {
            setJoinSignupOpen(false);
            setSignInOpen(true);
          }}
        />
      )}

      {signInOpen && (
        <SignInModal
          onClose={() => setSignInOpen(false)}
          onAuthenticated={() => {
            setSignInOpen(false);
            showToast('Signed in');
          }}
          onJoin={() => {
            setSignInOpen(false);
            setJoinSignupOpen(true);
          }}
        />
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#14141C] border border-purple-500/40 text-white text-sm shadow-neon-md backdrop-blur-xl">
          <span className="w-2 h-2 rounded-full bg-neon-light pulse-dot" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

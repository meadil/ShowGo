import { useState } from 'react';
import { Menu, X, AudioWaveform, CalendarPlus } from 'lucide-react';

interface NavbarProps {
  onCreateEvent: () => void;
  onJoinNow: () => void;
  onShowEvents: () => void;
  onShowProfile: () => void;
  activePage: 'events' | 'profile';
  userName: string | null;
  onSignOut: () => void;
}

export default function Navbar({ onCreateEvent, onJoinNow, onShowEvents, onShowProfile, activePage, userName, onSignOut }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAuthenticated = Boolean(userName);

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 lg:px-8">
      <nav className="glass-nav max-w-6xl mx-auto rounded-2xl px-4 sm:px-6 h-16 flex items-center justify-between shadow-2xl">
        <a href="#" className="flex items-center gap-2.5 group focus:outline-none">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-violet-800 shadow-neon-sm group-hover:shadow-neon-md transition-shadow">
            <AudioWaveform className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-white">
            ShowGo
          </span>
          <span
            className="w-2 h-2 rounded-full bg-neon-purple pulse-dot ml-0.5"
            title="Live events happening now"
          />
        </a>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={onShowEvents} className={`px-3.5 py-2 rounded-lg text-sm font-medium text-white transition-colors ${activePage === 'events' ? 'bg-white/10' : 'bg-white/5 hover:bg-white/10'}`}>
            Events
          </button>
          {isAuthenticated && (
            <button
              onClick={onCreateEvent}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 shadow-neon-sm transition-all"
            >
              <CalendarPlus className="w-4 h-4" />
              Create Event
            </button>
          )}
          {isAuthenticated && (
            <button onClick={onShowProfile} className={`px-3 py-2 rounded-lg text-sm font-medium text-white ${activePage === 'profile' ? 'bg-white/10' : 'text-zinc-300 hover:text-white'}`}>Profile</button>
          )}
          {isAuthenticated ? (
            <button
              onClick={onSignOut}
              className="btn-glow px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 shadow-neon-sm hover:shadow-neon-md transition-all"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={onJoinNow}
              className="btn-glow px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 shadow-neon-sm hover:shadow-neon-md transition-all"
            >
              Join Now
            </button>
          )}
        </div>

        <div className="flex md:hidden items-center">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-zinc-300"
            aria-label="Menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden glass-nav max-w-6xl mx-auto mt-2 rounded-2xl p-4 flex flex-col gap-2 border border-white/10 shadow-2xl">
          <button onClick={() => { setMenuOpen(false); onShowEvents(); }} className="px-4 py-2.5 rounded-xl text-left text-white bg-white/10 font-medium text-sm">Events</button>
          {isAuthenticated && (
            <button onClick={() => { setMenuOpen(false); onShowProfile(); }} className="px-4 py-2.5 rounded-xl text-left text-white bg-white/10 font-medium text-sm">Profile</button>
          )}
          {isAuthenticated && (
            <button
              onClick={() => {
                setMenuOpen(false);
                onCreateEvent();
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white bg-gradient-to-r from-purple-600 to-violet-600 font-semibold text-sm"
            >
              <CalendarPlus className="w-4 h-4" />
              Create Event
            </button>
          )}
          <div className="h-px bg-white/10 my-2" />
          <div className="grid grid-cols-1 gap-2">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="py-2.5 rounded-xl text-sm font-medium text-zinc-200 bg-white/5 border border-white/10"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onJoinNow();
                }}
                className="py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-violet-600"
              >
                Join Now
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

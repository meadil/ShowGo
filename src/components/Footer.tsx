import { useEffect } from 'react';
import { Instagram, Twitter, Music2, AudioWaveform } from 'lucide-react';

const SOCIALS = [
  { icon: Instagram, label: 'Instagram' },
  { icon: Twitter, label: 'Twitter' },
  { icon: Music2, label: 'Music' },
];

const PLATFORM_LINKS = ['Discover Events', 'Partner Venues', 'Artist Drops', 'Mobile App'];
const SUPPORT_LINKS = ['Help Center', 'Event Discovery', 'Privacy Policy', 'Terms of Service'];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-obsidian/90 backdrop-blur-lg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-violet-800 flex items-center justify-center shadow-neon-sm">
                <AudioWaveform className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">ShowGo</span>
            </div>
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed mb-5">
              The next-generation live music discovery platform built for fans who live
              for the encore.
            </p>
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 hover:border-purple-500/50 flex items-center justify-center text-zinc-400 hover:text-purple-300 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-sm text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              {PLATFORM_LINKS.map((link) => (
                <li key={link}>
                  <a href="#events" className="hover:text-purple-300 transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold text-sm text-white mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              {SUPPORT_LINKS.map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-purple-300 transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <p>© 2026 ShowGo Inc. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            System Operational
          </p>
        </div>
      </div>
    </footer>
  );
}

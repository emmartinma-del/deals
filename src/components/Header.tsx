'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Star, User, Settings, History } from 'lucide-react';

const nav = [
  { href: '/', label: 'Suche', icon: Search },
  { href: '/memberships', label: 'Mitgliedschaften', icon: Star },
  { href: '/profile', label: 'Profil', icon: User },
  { href: '/history', label: 'Verlauf', icon: History },
  { href: '/settings', label: 'Einstellungen', icon: Settings },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
            <span className="text-2xl">🎯</span>
            <span>DealFinder</span>
            <span className="text-xs font-normal text-gray-400 ml-1">CH & International</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === href
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        {/* Mobile nav */}
        <nav className="md:hidden flex border-t border-gray-100 -mx-4 px-2 py-1 gap-1 overflow-x-auto">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                pathname === href
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

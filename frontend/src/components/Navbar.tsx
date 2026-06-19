'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '../store/useAuthStore';
import { useEffect } from 'react';
import { Compass, Heart, Calendar, Video, Shield, User, LogOut, Plane, Map, MessageSquare } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-cardBorder shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 text-2xl font-bold font-display tracking-wide bg-gradient-to-r from-accentPurple to-accentPink bg-clip-text text-transparent">
          <Plane className="h-6 w-6 text-accentPurple stroke-[2.5]" />
          <span>Tripla</span>
        </Link>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center space-x-1">

          <Link
            href="/"
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
              isActive('/')
                ? 'bg-accentPurple/10 text-accentPurple'
                : 'text-mutedGray hover:text-textPrimary hover:bg-cardBg'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>Community</span>
          </Link>

          <Link
            href="/booking"
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
              isActive('/booking') || pathname.startsWith('/booking/')
                ? 'bg-accentPurple/10 text-accentPurple'
                : 'text-mutedGray hover:text-textPrimary hover:bg-cardBg'
            }`}
          >
            <Plane className="h-4 w-4 rotate-45" />
            <span>Booking</span>
          </Link>

          <Link
            href="/trips"
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
              isActive('/trips') || pathname.startsWith('/trips/')
                ? 'bg-accentPurple/10 text-accentPurple'
                : 'text-mutedGray hover:text-textPrimary hover:bg-cardBg'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Trip Planner</span>
          </Link>

          {user && (user.role === 'traveler' || user.role === 'admin') && (
            <Link
              href="/creator"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                isActive('/creator')
                  ? 'bg-accentPurple/10 text-accentPurple'
                  : 'text-mutedGray hover:text-textPrimary hover:bg-cardBg'
              }`}
            >
              <Video className="h-4 w-4" />
              <span>Creator Hub</span>
            </Link>
          )}

          {user && user.role === 'admin' && (
            <Link
              href="/admin"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                pathname.startsWith('/admin')
                  ? 'bg-accentPurple/10 text-accentPurple'
                  : 'text-mutedGray hover:text-textPrimary hover:bg-cardBg'
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        {/* Right side buttons */}
        <div className="flex items-center space-x-3">
          {user ? (
            <div className="flex items-center space-x-4">
              <Link
                href="/profile"
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-all ${
                  isActive('/profile')
                    ? 'border-accentPurple text-accentPurple bg-accentPurple/5'
                    : 'border-cardBorder text-mutedGray hover:text-textPrimary hover:bg-cardBg'
                }`}
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-6 w-6 rounded-full"
                />
                <span className="text-xs font-semibold hidden sm:inline">{user.name}</span>
              </Link>
              <button
                onClick={logout}
                className="text-mutedGray hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-cardBg"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                href="/login"
                className="text-sm font-semibold text-mutedGray hover:text-textPrimary px-3 py-2 transition-all"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold bg-gradient-to-r from-accentPurple to-accentPink text-white px-4 py-2 rounded-lg hover:opacity-90 shadow-md shadow-accentPurple/25 transition-all"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

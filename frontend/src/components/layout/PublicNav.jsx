import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Wallet } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

const navLinks = [
  { href: '/how-it-works', label: 'How it Works' },
  { href: '/features', label: 'Features' },
  { href: '/developers', label: 'Developers' },
  { href: '/about', label: 'About' },
];

export const PublicNav = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
            <Wallet className="h-5 w-5 text-green-500" />
          </div>
          <span className="text-xl font-bold text-slate-900">WillPay</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex md:items-center md:gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              data-testid={`nav-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
              className={cn(
                'text-sm font-medium transition-colors hover:text-slate-900',
                location.pathname === link.href
                  ? 'text-slate-900'
                  : 'text-slate-600'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex md:items-center md:gap-3">
          <Link to="/login">
            <Button variant="ghost" className="text-slate-700" data-testid="login-btn">
              Log in
            </Button>
          </Link>
          <Link to="/register">
            <Button className="bg-slate-900 hover:bg-slate-800" data-testid="signup-btn">
              Get Started
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="md:hidden p-2 text-slate-600"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          data-testid="mobile-menu-btn"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white animate-slideDown">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'block py-2 text-base font-medium transition-colors',
                  location.pathname === link.href
                    ? 'text-slate-900'
                    : 'text-slate-600'
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  Log in
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-slate-900 hover:bg-slate-800">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicNav;

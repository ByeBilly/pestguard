'use client';
import { useState, useEffect } from 'react';
 import Link from'next/link';
 import Icon from'@/components/ui/AppIcon';
import { useAuth } from '@/contexts/AuthContext';
import ProGateModal from '@/components/common/ProGateModal';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showProModal, setShowProModal] = useState(false);
  const { user, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { id: 'nav_homepage', label: 'Home', href: '/homepage' },
    { id: 'nav_field_capture', label: 'Field Capture', href: '/field-capture' },
    { id: 'nav_dashboard', label: 'Dashboard', href: '/dashboard' },
    { id: 'nav_records', label: 'Records', href: '/records' },
    { id: 'nav_settings', label: 'Settings', href: '/settings' },
  ]

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleUpgradeClick = () => {
    if (!user) {
      // Redirect to login if not authenticated
      window.location.href = '/login';
      return;
    }
    setShowProModal(true);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/90 backdrop-blur-md shadow-sm py-4'
            : 'bg-transparent py-6'
        }`}
      >
        <nav className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/homepage"
            className="text-2xl font-bold tracking-tight uppercase text-primary hover:text-primary/80 transition-colors"
          >
            PestGuard.
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks?.map((link) => (
              <Link
                key={link?.id}
                href={link?.href}
                className="text-sm font-medium text-foreground/60 hover:text-primary transition-colors uppercase tracking-wider"
              >
                {link?.label}
              </Link>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <>
                <button
                  onClick={handleUpgradeClick}
                  className="border border-primary text-primary px-6 py-2 rounded-full text-sm font-bold hover:bg-primary/10 transition-all"
                >
                  Upgrade to Pro
                </button>
                <button
                  onClick={handleSignOut}
                  className="bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-bold hover:bg-primary/90 transition-all"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-bold hover:bg-primary/90 transition-all"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2"
            aria-label="Toggle mobile menu"
          >
            <Icon
              name={isMobileMenuOpen ? 'XMarkIcon' : 'Bars3Icon'}
              size={24}
              className="text-foreground"
            />
          </button>
        </nav>
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-border shadow-lg">
            <div className="px-6 py-4 space-y-4">
              {navLinks?.map((link) => (
                <Link
                  key={link?.id}
                  href={link?.href}
                  className="block text-sm font-medium text-foreground/60 hover:text-primary transition-colors uppercase tracking-wider"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link?.label}
                </Link>
              ))}
              {user ? (
                <>
                  <button
                    onClick={() => {
                      handleUpgradeClick();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full border border-primary text-primary px-6 py-2 rounded-full text-sm font-bold hover:bg-primary/10 transition-all"
                  >
                    Upgrade to Pro
                  </button>
                  <button
                    onClick={() => {
                      handleSignOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-bold hover:bg-primary/90 transition-all"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="block bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-bold hover:bg-primary/90 transition-all text-center"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
      <ProGateModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        onSuccess={() => {
          // Refresh the page to update Pro status
          window.location?.reload();
        }}
      />
    </>
  );
}
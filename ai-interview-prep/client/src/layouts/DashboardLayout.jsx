import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { Link, NavLink, Outlet } from 'react-router';
import { APP_TEXT } from '../data/appText.js';
import { NAV_ITEMS } from '../data/navItems.js';
import { useAuth } from '../hooks/useAuth.js';

const getNavLinkClass = ({ isActive }) =>
  `inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
    isActive
      ? 'bg-slate-100 text-slate-900'
      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
  }`;

const logoutButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60';

function DashboardLayout() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Menu khula ho to Escape dabane par band ho jaye
  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success(APP_TEXT.dashboard.logoutSuccess);
    } catch {
      toast.error(APP_TEXT.dashboard.logoutError);
    }
  };

  const closeMenu = () => setIsMenuOpen(false);
  const logoutLabel = isLoggingOut
    ? APP_TEXT.dashboard.loggingOut
    : APP_TEXT.dashboard.logout;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 xs:px-6 sm:px-8">
          <Link
            to="/dashboard"
            className="rounded-md text-base font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:text-lg"
          >
            {APP_TEXT.appName}
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-4 md:flex">
            <nav
              aria-label={APP_TEXT.nav.mainLabel}
              className="flex items-center gap-1"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.to} to={item.to} className={getNavLinkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <span
              className="max-w-40 truncate text-sm text-slate-600"
              title={user.name}
            >
              {user.name}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className={logoutButtonClass}
            >
              <FiLogOut aria-hidden="true" />
              {logoutLabel}
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={
              isMenuOpen ? APP_TEXT.nav.closeMenu : APP_TEXT.nav.openMenu
            }
            className="inline-flex size-11 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 md:hidden"
          >
            {isMenuOpen ? (
              <FiX className="text-xl" aria-hidden="true" />
            ) : (
              <FiMenu className="text-xl" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div
            id="mobile-menu"
            className="border-t border-slate-200 px-4 py-3 xs:px-6 sm:px-8 md:hidden"
          >
            <nav
              aria-label={APP_TEXT.nav.mainLabel}
              className="flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  className={getNavLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <p className="mt-3 break-all px-3 text-sm text-slate-500">
              {user.email}
            </p>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className={`${logoutButtonClass} mt-3 w-full`}
            >
              <FiLogOut aria-hidden="true" />
              {logoutLabel}
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 xs:px-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;

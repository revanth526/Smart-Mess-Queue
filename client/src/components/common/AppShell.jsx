import React, { useState } from 'react';
import { SmartMessLogo } from './SmartMessLogo.jsx';
import { CloseIcon, LogOutIcon, MenuIcon } from './Icons.jsx';

/**
 * Shared application shell with a 256px sidebar on desktop,
 * collapsible drawer on mobile, and a 56px top bar.
 */
export function AppShell({
  portalTitle,
  portalSubtitle,
  navItems = [],
  activeNavId,
  onSelectNav,
  user,
  onLogout,
  headerRight,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (id) => {
    onSelectNav?.(id);
    setMobileMenuOpen(false);
  };

  const renderNavList = () => (
    <nav className="flex-1 px-4 py-4 space-y-1" aria-label={portalTitle || 'Primary navigation'}>
      {navItems.map((item) => {
        const isActive = item.id === activeNavId;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`w-full h-9 px-3 rounded-lg flex items-center justify-between text-sm transition-colors duration-150 ease-unslop ${
              isActive
                ? 'bg-mess-raised text-mess-ink font-medium border border-mess-border'
                : 'text-mess-inkSecondary hover:bg-mess-raised/60 hover:text-mess-ink font-normal border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {Icon && (
                <span className="w-4 flex items-center justify-center shrink-0">
                  <Icon
                    size={16}
                    className={isActive ? 'text-mess-accentText' : 'text-mess-inkMuted'}
                  />
                </span>
              )}
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge !== null && (
              <span
                className={`ml-2 font-mono text-xs tabular-nums px-1.5 py-0.5 rounded ${
                  isActive
                    ? 'bg-mess-surface text-mess-ink border border-mess-border'
                    : 'text-mess-inkMuted'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-mess-bg text-mess-ink flex">
      {/* Desktop Sidebar (256px) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-mess-surface border-r border-mess-border">
        <div className="h-16 px-4 flex items-center border-b border-mess-border">
          <SmartMessLogo size="sm" subtitle={portalSubtitle} />
        </div>

        {renderNavList()}

        {/* User Footer */}
        <div className="p-4 border-t border-mess-border space-y-3">
          {user && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-mess-ink truncate">{user.name}</p>
              <p className="text-xs text-mess-inkMuted truncate font-mono">
                {user.rollNo ? `ID ${user.rollNo}` : user.email}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="w-full h-9 px-3 rounded-lg border border-mess-border bg-mess-surface text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink active:scale-[0.98] motion-reduce:active:scale-100 transition-[background-color,color,transform] duration-150 ease-out flex items-center gap-2"
          >
            <LogOutIcon size={15} className="text-mess-inkMuted" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-mess-ink/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-mess-surface border-r border-mess-border flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-mess-border">
              <SmartMessLogo size="sm" subtitle={portalSubtitle} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-mess-inkMuted hover:bg-mess-raised hover:text-mess-ink active:scale-[0.98] motion-reduce:active:scale-100 transition-[background-color,color,transform] duration-150 ease-out"
                aria-label="Close navigation menu"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            {renderNavList()}
            <div className="p-4 border-t border-mess-border">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full h-9 px-3 rounded-lg border border-mess-border bg-mess-surface text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink active:scale-[0.98] motion-reduce:active:scale-100 transition-[background-color,color,transform] duration-150 ease-out flex items-center gap-2"
              >
                <LogOutIcon size={15} className="text-mess-inkMuted" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-mess-surface/95 backdrop-blur-[2px] border-b border-mess-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink active:scale-[0.98] motion-reduce:active:scale-100 transition-[background-color,color,transform] duration-150 ease-out"
              aria-label="Open navigation menu"
            >
              <MenuIcon size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-medium text-mess-ink truncate">
                {portalTitle}
              </h1>
            </div>
          </div>

          {headerRight && <div className="flex items-center gap-3">{headerRight}</div>}
        </header>

        {/* Page Body */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

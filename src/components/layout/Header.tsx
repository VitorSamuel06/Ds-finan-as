import { useState } from 'react';
import { Menu, X, TrendingUp, Home, ArrowDownCircle, ArrowUpCircle, LogOut, ChevronRight, Sun, Moon, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Início', icon: Home },
  { id: 'income', label: 'Entradas', icon: ArrowDownCircle },
  { id: 'expenses', label: 'Saídas', icon: ArrowUpCircle },
];

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { signOut, userName } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const handleNav = (page: string) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Left: Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius)] bg-[var(--primary)]">
              <TrendingUp className="h-4 w-4 text-[var(--primary-foreground)]" />
            </div>
            <span className="text-lg font-bold text-[var(--foreground)] tracking-tight">
              DS <span className="text-[var(--primary)]">Finanças</span>
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex items-center justify-end gap-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 rounded-[var(--radius)] px-3 py-2 text-sm font-medium transition-all duration-150
                    ${active
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'text-[var(--foreground)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]'
                    }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            
            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-[var(--radius)] px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)] transition-all duration-150"
              >
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary)]/20 text-[var(--primary)] text-xs font-bold">
                  {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate">{userName || 'Conta'}</span>
                <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
              </button>
              
              {/* Dropdown Menu */}
              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 z-40 w-48 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] shadow-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--border)]">
                      <p className="text-sm font-semibold text-[var(--foreground)]">{userName || 'Usuário'}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">Conta pessoal</p>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--destructive)] hover:bg-[var(--destructive)]/10 transition-colors"
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      <span>Sair da conta</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center rounded-[var(--radius)] p-2 text-[var(--foreground)] hover:bg-[var(--accent)] transition-colors"
              title={`Mudar para modo ${resolvedTheme === 'dark' ? 'claro' : 'escuro'}`}
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setMenuOpen(false)}
          />

          {/* Sidebar */}
          <aside className="relative z-10 flex h-full w-72 flex-col bg-[var(--card)] shadow-2xl animate-slide-in">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius)] bg-[var(--primary)]">
                  <TrendingUp className="h-5 w-5 text-[var(--primary-foreground)]" />
                </div>
                <span className="text-lg font-bold tracking-tight">
                  DS <span className="text-[var(--primary)]">Finanças</span>
                </span>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] hover:bg-[var(--accent)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* User Info */}
            <div className="border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-semibold text-sm">
                  {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">{userName || 'Usuário'}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Conta pessoal</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4">
              <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
                Navegação
              </p>
              <ul className="space-y-1">
                {navItems.map(item => {
                  const Icon = item.icon;
                  const active = currentPage === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => handleNav(item.id)}
                        className={`flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm font-medium transition-all duration-150 group
                          ${active
                            ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                            : 'text-[var(--foreground)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]'
                          }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="flex-1 text-left">{item.label}</span>
                        {active && <ChevronRight className="h-4 w-4 opacity-70" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Sign Out */}
            <div className="border-t border-[var(--border)] p-4 space-y-2">
              <button
                onClick={toggleTheme}
                className="flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)] transition-colors"
              >
                {resolvedTheme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 shrink-0" />
                    <span>Modo Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 shrink-0" />
                    <span>Modo Escuro</span>
                  </>
                )}
              </button>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm font-medium text-[var(--destructive)] hover:bg-[var(--destructive)]/10 transition-colors"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Sair da conta</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

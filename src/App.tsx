import { AuthProvider, useAuth } from './contexts/AuthContext';
import { FinanceProvider } from './contexts/FinanceContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { IncomePage } from './pages/IncomePage';
import { ExpensesPage } from './pages/ExpensesPage';
import { Header } from './components/layout/Header';
import { useState } from 'react';
import { Home, Wallet, CreditCard } from 'lucide-react';

type Page = 'dashboard' | 'income' | 'expenses';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--primary)] border-t-transparent" />
          <p className="text-sm text-[var(--muted-foreground)] animate-pulse">Carregando DS Finanças...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <FinanceProvider>
      <div className="min-h-screen bg-[var(--background)] flex flex-col">
        <Header currentPage={currentPage} onNavigate={(p) => setCurrentPage(p as Page)} />
        <main className="flex-1 pb-8">
          {currentPage === 'dashboard' && <DashboardPage />}
          {currentPage === 'income' && <IncomePage />}
          {currentPage === 'expenses' && <ExpensesPage />}
        </main>
        {/* Bottom nav for mobile */}
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-sm">
          <div className="grid grid-cols-3">
            {[
              { id: 'dashboard', label: 'Início', Icon: Home },
              { id: 'income', label: 'Entradas', Icon: Wallet },
              { id: 'expenses', label: 'Saídas', Icon: CreditCard },
            ].map(item => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id as Page)}
                  className={`flex flex-col items-center gap-1 py-3 px-2 text-xs font-medium transition-colors
                    ${currentPage === item.id
                      ? 'text-[var(--primary)]'
                      : 'text-[var(--muted-foreground)]'
                    }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
        {/* Bottom padding for mobile nav */}
        <div className="h-16 sm:hidden" />
      </div>
    </FinanceProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

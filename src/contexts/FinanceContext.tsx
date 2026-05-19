import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export interface Transaction {
  id: string;
  user_id: string;
  name: string;
  category: string;
  value: number;
  type: 'income' | 'expense';
  date: string;
  created_at: string;
}

export interface TransactionInput {
  name: string;
  category: string;
  value: number;
  type: 'income' | 'expense';
  date: string;
}

interface FinanceContextType {
  transactions: Transaction[];
  loading: boolean;
  addTransaction: (data: TransactionInput) => Promise<{ error: string | null }>;
  deleteTransaction: (id: string) => Promise<{ error: string | null }>;
  refreshTransactions: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshTransactions = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });
      if (!error && data) {
        setTransactions(data as Transaction[]);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshTransactions();
    } else {
      setTransactions([]);
    }
  }, [user, refreshTransactions]);

  const addTransaction = async (data: TransactionInput): Promise<{ error: string | null }> => {
    if (!user) return { error: 'Usuário não autenticado' };
    const { error } = await supabase.from('transactions').insert({
      user_id: user.id,
      ...data,
    });
    if (error) return { error: error.message };
    await refreshTransactions();
    return { error: null };
  };

  const deleteTransaction = async (id: string): Promise<{ error: string | null }> => {
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) return { error: error.message };
    setTransactions(prev => prev.filter(t => t.id !== id));
    return { error: null };
  };

  return (
    <FinanceContext.Provider value={{ transactions, loading, addTransaction, deleteTransaction, refreshTransactions }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider');
  return context;
}

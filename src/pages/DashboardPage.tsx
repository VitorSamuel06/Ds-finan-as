import { useState, useMemo } from 'react';
import { ArrowDownCircle, ArrowUpCircle, TrendingUp, TrendingDown, Calendar, BarChart3 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend, LabelList
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useFinance } from '../contexts/FinanceContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { format, getMonth, getYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

// Chart colors from palette
const getChartColors = () => {
  return {
    entradas: '#4ADE80', // Success green - oklch(0.54 0.20 145)
    saidas: '#EF4444'    // Destructive red - oklch(0.63 0.22 27)
  };
};

type FilterMode = 'monthly' | 'yearly';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

interface TooltipPayload {
  value: number;
  name: string;
  color: string;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-3 shadow-lg">
        <p className="text-xs font-semibold text-[var(--foreground)] mb-2">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className="h-2 w-2 rounded-full" style={{ background: p.color }} />
            <span className="text-[var(--muted-foreground)]">{p.name}:</span>
            <span className="font-medium text-[var(--foreground)]">{formatCurrency(p.value)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function DashboardPage() {
  const { userName } = useAuth();
  const { transactions } = useFinance();
  const now = new Date();
  const [filterMode, setFilterMode] = useState<FilterMode>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(getMonth(now));
  const [selectedYear, setSelectedYear] = useState(getYear(now));
  const colors = getChartColors();

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const date = new Date(t.date);
      if (filterMode === 'monthly') {
        return getMonth(date) === selectedMonth && getYear(date) === selectedYear;
      }
      return getYear(date) === selectedYear;
    });
  }, [transactions, filterMode, selectedMonth, selectedYear]);

  const totalIncome = useMemo(() => filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.value, 0), [filtered]);
  const totalExpenses = useMemo(() => filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.value, 0), [filtered]);
  const balance = totalIncome - totalExpenses;

  // Chart data by category (expenses)
  const chartData = useMemo(() => {
    const categories: Record<string, { income: number; expense: number }> = {};
    filtered.forEach(t => {
      if (!categories[t.category]) categories[t.category] = { income: 0, expense: 0 };
      categories[t.category][t.type === 'income' ? 'income' : 'expense'] += t.value;
    });
    return Object.entries(categories)
      .map(([cat, vals]) => ({ category: cat, Entradas: vals.income, Saídas: vals.expense }))
      .sort((a, b) => (b.Saídas + b.Entradas) - (a.Saídas + a.Entradas))
      .slice(0, 8);
  }, [filtered]);

  // Monthly chart data for yearly view
  const monthlyChartData = useMemo(() => {
    if (filterMode !== 'yearly') return [];
    return MONTHS.map((month, idx) => {
      const monthTrans = transactions.filter(t => {
        const d = new Date(t.date);
        return getMonth(d) === idx && getYear(d) === selectedYear;
      });
      return {
        category: month.slice(0, 3),
        Entradas: monthTrans.filter(t => t.type === 'income').reduce((s, t) => s + t.value, 0),
        Saídas: monthTrans.filter(t => t.type === 'expense').reduce((s, t) => s + t.value, 0),
      };
    });
  }, [transactions, filterMode, selectedYear]);

  const displayChartData = filterMode === 'yearly' ? monthlyChartData : chartData;

  const firstHourGreeting = () => {
    const h = now.getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            {firstHourGreeting()}, <span className="text-[var(--primary)]">{userName || 'Usuário'}</span>
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            {format(now, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
      </div>

      {/* Filter Toggle */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-[var(--radius)] border border-[var(--border)] overflow-hidden">
            <button
              onClick={() => setFilterMode('monthly')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
                filterMode === 'monthly'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:bg-[var(--accent)]'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Mensal
            </button>
            <button
              onClick={() => setFilterMode('yearly')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
                filterMode === 'yearly'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:bg-[var(--accent)]'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Anual
            </button>
          </div>

          {filterMode === 'monthly' && (
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(Number(e.target.value))}
              className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i}>{m}</option>
              ))}
            </select>
          )}
          <select
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            {YEARS.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Income Card */}
        <Card className="group hover:shadow-md transition-shadow duration-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Total de Entradas</CardDescription>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--success)]/15">
                <ArrowDownCircle className="h-5 w-5 text-[var(--success)]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-[var(--success)]">
              {formatCurrency(totalIncome)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-[var(--success)]" />
              <span className="text-xs text-[var(--muted-foreground)]">
                {filtered.filter(t => t.type === 'income').length} transação(ões)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card className="group hover:shadow-md transition-shadow duration-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Total de Saídas</CardDescription>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--destructive)]/15">
                <ArrowUpCircle className="h-5 w-5 text-[var(--destructive)]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-[var(--destructive)]">
              {formatCurrency(totalExpenses)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1.5">
              <TrendingDown className="h-3.5 w-3.5 text-[var(--destructive)]" />
              <span className="text-xs text-[var(--muted-foreground)]">
                {filtered.filter(t => t.type === 'expense').length} transação(ões)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Balance Card */}
        <Card className={`group hover:shadow-md transition-shadow duration-200 ${balance >= 0 ? 'border-[var(--success)]/30' : 'border-[var(--destructive)]/30'}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>Saldo do Período</CardDescription>
              <div className={`flex h-9 w-9 items-center justify-center rounded-full ${balance >= 0 ? 'bg-[var(--primary)]/15' : 'bg-[var(--destructive)]/15'}`}>
                <TrendingUp className={`h-5 w-5 ${balance >= 0 ? 'text-[var(--primary)]' : 'text-[var(--destructive)]'}`} />
              </div>
            </div>
            <CardTitle className={`text-2xl font-bold ${balance >= 0 ? 'text-[var(--primary)]' : 'text-[var(--destructive)]'}`}>
              {formatCurrency(balance)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--muted-foreground)]">
                {balance >= 0 ? '✅ Saldo positivo' : '⚠️ Saldo negativo'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[var(--primary)]" />
            {filterMode === 'yearly'
              ? `Visão Anual — ${selectedYear}`
              : `Gastos por Categoria — ${MONTHS[selectedMonth]} ${selectedYear}`}
          </CardTitle>
          <CardDescription>
            {filterMode === 'yearly'
              ? 'Entradas e saídas por mês ao longo do ano'
              : 'Distribuição de entradas e saídas por categoria no período'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {displayChartData.length === 0 || displayChartData.every(d => d.Entradas === 0 && d.Saídas === 0) ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <BarChart3 className="h-12 w-12 text-[var(--muted-foreground)]/40 mb-3" />
              <p className="text-sm text-[var(--muted-foreground)]">Nenhuma transação encontrada no período selecionado</p>
              <p className="text-xs text-[var(--muted-foreground)]/60 mt-1">Adicione entradas ou saídas para visualizar o gráfico</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart 
                data={displayChartData} 
                margin={{ top: 20, right: 30, left: 60, bottom: 60 }}
                barCategoryGap={filterMode === 'yearly' ? '25%' : '20%'}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  angle={displayChartData.length > 6 ? -45 : 0}
                  textAnchor={displayChartData.length > 6 ? 'end' : 'middle'}
                  height={displayChartData.length > 6 ? 80 : 30}
                />
                <YAxis
                  tickFormatter={value => `R$ ${Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} cursor={false} />
                <Legend
                  wrapperStyle={{ fontSize: '13px', color: 'var(--foreground)', paddingTop: '20px' }}
                  iconType="square"
                />
                <Bar dataKey="Entradas" fill={colors.entradas} radius={[6, 6, 0, 0]} maxBarSize={50} fillOpacity={0.9}>
                  {displayChartData.length <= 6 && (
                    <LabelList 
                      dataKey="Entradas" 
                      position="top" 
                      formatter={(value: number) => value > 0 ? formatCurrency(value) : ''} 
                      fontSize={11}
                      fill="var(--foreground)"
                    />
                  )}
                </Bar>
                <Bar dataKey="Saídas" fill={colors.saidas} radius={[6, 6, 0, 0]} maxBarSize={50} fillOpacity={0.9}>
                  {displayChartData.length <= 6 && (
                    <LabelList 
                      dataKey="Saídas" 
                      position="top" 
                      formatter={(value: number) => value > 0 ? formatCurrency(value) : ''} 
                      fontSize={11}
                      fill="var(--foreground)"
                    />
                  )}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

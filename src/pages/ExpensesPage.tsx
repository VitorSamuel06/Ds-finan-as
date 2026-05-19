import React, { useState, useMemo } from 'react';
import { Plus, ArrowUpCircle, Trash2, Search, FilterX, ShoppingCart, Bike, Heart, BookOpen, Smile, Droplet, Globe, Zap, Home, Bus, Fuel, Shirt, Pill, Smartphone, Dumbbell, PawPrint, Plane, UtensilsCrossed, ShoppingBag, Wrench, Shield, FileText, HelpCircle } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getMonth, getYear } from 'date-fns';

const EXPENSE_CATEGORIES = [
  'Mercado',
  'Delivery',
  'Saúde',
  'Educação',
  'Lazer',
  'Água',
  'Internet',
  'Energia Elétrica',
  'Aluguel',
  'Transporte',
  'Combustível',
  'Vestuário',
  'Farmácia',
  'Assinaturas',
  'Academia',
  'Pets',
  'Viagem',
  'Restaurante',
  'Compras',
  'Manutenção',
  'Seguros',
  'Impostos',
  'Outro',
];

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Mercado': <ShoppingCart className="h-4 w-4" />,
  'Delivery': <Bike className="h-4 w-4" />,
  'Saúde': <Heart className="h-4 w-4" />,
  'Educação': <BookOpen className="h-4 w-4" />,
  'Lazer': <Smile className="h-4 w-4" />,
  'Água': <Droplet className="h-4 w-4" />,
  'Internet': <Globe className="h-4 w-4" />,
  'Energia Elétrica': <Zap className="h-4 w-4" />,
  'Aluguel': <Home className="h-4 w-4" />,
  'Transporte': <Bus className="h-4 w-4" />,
  'Combustível': <Fuel className="h-4 w-4" />,
  'Vestuário': <Shirt className="h-4 w-4" />,
  'Farmácia': <Pill className="h-4 w-4" />,
  'Assinaturas': <Smartphone className="h-4 w-4" />,
  'Academia': <Dumbbell className="h-4 w-4" />,
  'Pets': <PawPrint className="h-4 w-4" />,
  'Viagem': <Plane className="h-4 w-4" />,
  'Restaurante': <UtensilsCrossed className="h-4 w-4" />,
  'Compras': <ShoppingBag className="h-4 w-4" />,
  'Manutenção': <Wrench className="h-4 w-4" />,
  'Seguros': <Shield className="h-4 w-4" />,
  'Impostos': <FileText className="h-4 w-4" />,
  'Outro': <HelpCircle className="h-4 w-4" />,
};

export function ExpensesPage() {
  const { transactions, addTransaction, deleteTransaction, loading } = useFinance();
  const { user } = useAuth();
  const now = new Date();

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formValue, setFormValue] = useState('');
  const [formDate, setFormDate] = useState(now.toISOString().split('T')[0]);
  const [formError, setFormError] = useState('');

  // Filter state
  const [filterCategory, setFilterCategory] = useState('');
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterYear, setFilterYear] = useState(String(now.getFullYear()));
  const [searchName, setSearchName] = useState('');

  const expenses = useMemo(() =>
    transactions.filter(t => t.type === 'expense'),
    [transactions]
  );

  const filtered = useMemo(() => {
    return expenses.filter(t => {
      const date = new Date(t.date);
      const matchCat = !filterCategory || t.category === filterCategory;
      const matchMonth = !filterMonth || getMonth(date) === Number(filterMonth);
      const matchYear = !filterYear || getYear(date) === Number(filterYear);
      const matchName = !searchName || t.name.toLowerCase().includes(searchName.toLowerCase());
      return matchCat && matchMonth && matchYear && matchName;
    });
  }, [expenses, filterCategory, filterMonth, filterYear, searchName]);

  const total = useMemo(() => filtered.reduce((s, t) => s + t.value, 0), [filtered]);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const cats: Record<string, number> = {};
    filtered.forEach(t => {
      cats[t.category] = (cats[t.category] || 0) + t.value;
    });
    return Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [filtered]);

  const resetForm = () => {
    setFormName('');
    setFormCategory('');
    setFormValue('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formName.trim()) { setFormError('Informe o nome da despesa.'); return; }
    if (!formCategory) { setFormError('Selecione uma categoria.'); return; }
    const val = parseFloat(formValue.replace(',', '.'));
    if (!formValue || isNaN(val) || val <= 0) { setFormError('Informe um valor válido.'); return; }
    if (!formDate) { setFormError('Informe a data.'); return; }
    if (!user) { setFormError('Usuário não autenticado.'); return; }

    setSubmitting(true);
    const { error } = await addTransaction({
      name: formName.trim(),
      category: formCategory,
      value: val,
      type: 'expense',
      date: formDate,
    });
    setSubmitting(false);

    if (error) {
      setFormError('Erro ao salvar. Verifique os dados e tente novamente.');
    } else {
      setModalOpen(false);
      resetForm();
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteId(id);
    await deleteTransaction(id);
    setDeleteId(null);
  };

  const clearFilters = () => {
    setFilterCategory('');
    setFilterMonth('');
    setFilterYear(String(now.getFullYear()));
    setSearchName('');
  };

  const hasFilters = filterCategory || filterMonth || searchName || filterYear !== String(now.getFullYear());

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-2">
            <ArrowUpCircle className="h-6 w-6 text-[var(--destructive)]" />
            Saídas
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            Acompanhe todos os seus gastos e despesas
          </p>
        </div>
        <Button
          onClick={() => { resetForm(); setModalOpen(true); }}
          className="gap-2 shrink-0"
          variant="destructive"
        >
          <Plus className="h-4 w-4" />
          Nova Saída
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="sm:col-span-2 border-[var(--destructive)]/30">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-[var(--muted-foreground)] font-medium">Total no Período</p>
              <p className="text-xl font-bold text-[var(--destructive)] mt-0.5">{formatCurrency(total)}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[var(--destructive)]/15 flex items-center justify-center">
              <ArrowUpCircle className="h-5 w-5 text-[var(--destructive)]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col p-4">
            <p className="text-xs text-[var(--muted-foreground)] font-medium">Despesas</p>
            <p className="text-xl font-bold text-[var(--foreground)] mt-0.5">{filtered.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col p-4">
            <p className="text-xs text-[var(--muted-foreground)] font-medium">Maior gasto</p>
            <p className="text-sm font-bold text-[var(--foreground)] mt-0.5 truncate">
              {categoryBreakdown[0] ? (
                <div className="flex items-center gap-2">
                  {CATEGORY_ICONS[categoryBreakdown[0][0]] || <HelpCircle className="h-4 w-4" />}
                  {categoryBreakdown[0][0]}
                </div>
              ) : '—'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Categories */}
      {categoryBreakdown.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {categoryBreakdown.map(([cat, val]) => (
            <Card key={cat} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {CATEGORY_ICONS[cat] || <HelpCircle className="h-4 w-4" />}
                    <span className="text-sm font-medium text-[var(--foreground)]">{cat}</span>
                  </div>
                  <span className="text-sm font-bold text-[var(--destructive)]">{formatCurrency(val)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--destructive)] transition-all duration-500"
                    style={{ width: `${total > 0 ? (val / total) * 100 : 0}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  {total > 0 ? ((val / total) * 100).toFixed(1) : 0}% do total
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="h-4 w-4 text-[var(--primary)]" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                type="text"
                placeholder="Buscar por nome..."
                value={searchName}
                onChange={e => setSearchName(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <Select
              options={[
                { value: '', label: 'Todas as categorias' },
                ...EXPENSE_CATEGORIES.map(c => ({
                  value: c,
                  label: (
                    <div className="flex items-center gap-2">
                      {CATEGORY_ICONS[c] || <HelpCircle className="h-4 w-4" />}
                      {c}
                    </div>
                  ),
                })),
              ]}
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              label=""
            />
            <Select
              options={[
                { value: '', label: 'Todos os meses' },
                ...MONTHS.map((m, i) => ({ value: String(i), label: m })),
              ]}
              value={filterMonth}
              onChange={e => setFilterMonth(e.target.value)}
              label=""
            />
            <div className="flex items-center gap-2">
              <Select
                options={YEARS.map(y => ({ value: String(y), label: String(y) }))}
                value={filterYear}
                onChange={e => setFilterYear(e.target.value)}
                label=""
                className="flex-1"
              />
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  title="Limpar filtros"
                  className="flex h-[42px] w-10 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--accent)] transition-colors"
                >
                  <FilterX className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--primary)] border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <ArrowUpCircle className="h-12 w-12 text-[var(--muted-foreground)]/40 mb-3" />
              <p className="text-sm font-medium text-[var(--muted-foreground)]">Nenhuma saída encontrada</p>
              <p className="text-xs text-[var(--muted-foreground)]/60 mt-1">
                {hasFilters ? 'Tente ajustar os filtros' : 'Adicione sua primeira saída clicando em "Nova Saída"'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[var(--destructive)]">
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--destructive)]">Saídas</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Categoria</th>
                    <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Data</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Valor</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filtered.map((t, idx) => (
                    <tr
                      key={t.id}
                      className="hover:bg-[var(--destructive)]/5 transition-colors group border-l-4 border-l-[var(--destructive)]"
                      style={{ animationDelay: `${idx * 30}ms` }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--destructive)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--destructive)]">
                            <ArrowUpCircle className="h-3 w-3" />
                            Saída
                          </span>
                          <span className="text-sm font-medium text-[var(--foreground)]">{t.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="destructive">
                          <div className="flex items-center gap-2">
                            {CATEGORY_ICONS[t.category] || <HelpCircle className="h-4 w-4" />}
                            {t.category}
                          </div>
                        </Badge>
                      </td>
                      <td className="hidden sm:table-cell px-4 py-4">
                        <span className="text-sm text-[var(--muted-foreground)]">
                          {new Date(t.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-bold text-[var(--destructive)]">
                          -{formatCurrency(t.value)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleDelete(t.id)}
                          disabled={deleteId === t.id}
                          className="opacity-0 group-hover:opacity-100 flex h-8 w-8 items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] hover:bg-[var(--destructive)]/10 hover:text-[var(--destructive)] transition-all disabled:opacity-50"
                          title="Excluir"
                        >
                          {deleteId === t.id
                            ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            : <Trash2 className="h-4 w-4" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Total Footer */}
              <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
                <span className="text-sm font-semibold text-[var(--muted-foreground)]">Total de Saídas:</span>
                <span className="text-lg font-bold text-[var(--destructive)]">{formatCurrency(total)}</span>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Add Modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); resetForm(); }}
        title="Nova Saída"
        description="Registre uma nova despesa ou gasto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome da despesa"
            type="text"
            placeholder="Ex: Conta de água"
            value={formName}
            onChange={e => setFormName(e.target.value)}
            autoFocus
          />
          <Select
            label="Categoria"
            options={EXPENSE_CATEGORIES.map(c => ({
              value: c,
              label: (
                <div className="flex items-center gap-2">
                  {CATEGORY_ICONS[c] || <HelpCircle className="h-4 w-4" />}
                  {c}
                </div>
              ),
            }))}
            value={formCategory}
            onChange={e => setFormCategory(e.target.value)}
            placeholder="Selecione uma categoria"
          />
          <Input
            label="Valor (R$)"
            type="number"
            placeholder="0,00"
            value={formValue}
            onChange={e => setFormValue(e.target.value)}
            min="0.01"
            step="0.01"
          />
          <Input
            label="Data"
            type="date"
            value={formDate}
            onChange={e => setFormDate(e.target.value)}
          />
          {formError && (
            <div className="rounded-[var(--radius)] bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 px-4 py-3">
              <p className="text-sm text-[var(--destructive)]">{formError}</p>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => { setModalOpen(false); resetForm(); }}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="destructive" className="flex-1" loading={submitting}>
              Salvar Saída
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import React, { useState } from 'react';
import { TrendingUp, Eye, EyeOff, Mail, Lock, User, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

type AuthView = 'login' | 'register' | 'forgot';

export function LoginPage() {
  const [view, setView] = useState<AuthView>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { signIn, signUp, resetPassword } = useAuth();

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const resetForm = () => {
    setError('');
    setSuccess('');
    setEmail('');
    setPassword('');
    setName('');
    setConfirmPassword('');
    setShowPassword(false);
  };

  const switchView = (v: AuthView) => {
    resetForm();
    setView(v);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Preencha todos os campos.');
      return;
    }
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) setError('E-mail ou senha incorretos. Verifique e tente novamente.');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password || !confirmPassword) {
      setError('Preencha todos os campos.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, name);
    setLoading(false);
    if (error) {
      setError('Erro ao criar conta. Verifique os dados e tente novamente.');
    } else {
      setSuccess('Conta criada com sucesso! Verifique seu e-mail para confirmar.');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) {
      setError('Informe seu e-mail.');
      return;
    }
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) {
      setError('Erro ao enviar e-mail. Verifique o endereço informado.');
    } else {
      setSuccess('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[2rem] border border-[var(--border)] bg-[var(--card)] p-8 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.45)]">
        <div className="mb-8 flex flex-col items-center text-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[var(--primary)] text-[var(--primary-foreground)]">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--muted-foreground)]">DS Finanças</p>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Acesse sua conta</h1>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-lg font-semibold text-[var(--foreground)]">Bem-vindo de volta</p>
            <p className="text-sm text-[var(--muted-foreground)]">Entre para continuar e gerenciar suas finanças com segurança.</p>
          </div>

          {view === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                label="E-mail"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                icon={<Mail className="h-4 w-4" />}
                autoComplete="email"
              />
              <div className="relative">
                <Input
                  label="Senha"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  icon={<Lock className="h-4 w-4" />}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3 top-[38px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <div className="rounded-[var(--radius)] bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 px-4 py-3">
                  <p className="text-sm text-[var(--destructive)]">{error}</p>
                </div>
              )}
              <Button type="submit" className="w-full" size="lg" loading={loading}>
                Entrar
              </Button>
              
              {/* Forgot Password & Sign Up Links */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => switchView('forgot')}
                  className="text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors text-left"
                >
                  Esqueceu sua senha?
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[var(--muted-foreground)]">Não tem conta?</span>
                  <button
                    type="button"
                    onClick={() => switchView('register')}
                    className="text-sm font-semibold text-[var(--primary)] hover:text-[var(--primary)]/80 transition-colors"
                  >
                    Cadastre-se aqui
                  </button>
                </div>
              </div>
            </form>
          )}

          {view === 'register' && (
            <div className="space-y-4">
              <button
                onClick={() => switchView('login')}
                className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar ao login
              </button>

              {success ? (
                <div className="rounded-[var(--radius)] bg-[var(--success)]/10 border border-[var(--success)]/25 p-6 text-center">
                  <CheckCircle className="mx-auto h-10 w-10 text-[var(--success)] mb-3" />
                  <p className="text-sm text-[var(--foreground)] font-medium">{success}</p>
                  <Button className="mt-4" variant="outline" onClick={() => switchView('login')}>
                    Ir para o login
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <Input
                    label="Nome completo"
                    type="text"
                    placeholder="Seu nome"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    icon={<User className="h-4 w-4" />}
                    autoComplete="name"
                  />
                  <Input
                    label="E-mail"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    icon={<Mail className="h-4 w-4" />}
                    autoComplete="email"
                  />
                  <div className="relative">
                    <Input
                      label="Senha"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Mínimo 6 caracteres"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      icon={<Lock className="h-4 w-4" />}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-3 top-[38px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <Input
                    label="Confirmar senha"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Repita a senha"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    icon={<Lock className="h-4 w-4" />}
                    autoComplete="new-password"
                  />
                  {error && (
                    <div className="rounded-[var(--radius)] bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 px-4 py-3">
                      <p className="text-sm text-[var(--destructive)]">{error}</p>
                    </div>
                  )}
                  <Button type="submit" className="w-full" size="lg" loading={loading}>
                    Criar conta
                  </Button>
                </form>
              )}
            </div>
          )}

          {view === 'forgot' && (
            <div className="space-y-4">
              <button
                onClick={() => switchView('login')}
                className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar ao login
              </button>
              {success ? (
                <div className="rounded-[var(--radius)] bg-[var(--success)]/10 border border-[var(--success)]/25 p-6 text-center">
                  <CheckCircle className="mx-auto h-10 w-10 text-[var(--success)] mb-3" />
                  <p className="text-sm text-[var(--foreground)] font-medium">{success}</p>
                  <Button className="mt-4" variant="outline" onClick={() => switchView('login')}>
                    Voltar ao login
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="space-y-4">
                  <Input
                    label="E-mail cadastrado"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    icon={<Mail className="h-4 w-4" />}
                    autoComplete="email"
                  />
                  {error && (
                    <div className="rounded-[var(--radius)] bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 px-4 py-3">
                      <p className="text-sm text-[var(--destructive)]">{error}</p>
                    </div>
                  )}
                  <Button type="submit" className="w-full" size="lg" loading={loading}>
                    Enviar link de recuperação
                  </Button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

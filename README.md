# DS Finanças — Gestão Financeira Pessoal

Aplicação web responsiva para gestão de finanças pessoais com acompanhamento de entradas, saídas e relatórios por categorias.

## 🚀 Tecnologias

- **Vite** — Build tool
- **React 19** — UI Library
- **TypeScript** — Type safety
- **Tailwind CSS v4** — Estilização (tema inspirado no preset b4NdeWejQ do Shadcn)
- **Supabase** — Backend / Autenticação / Banco de dados
- **Recharts** — Gráficos
- **date-fns** — Manipulação de datas

## ⚙️ Configuração

### 1. Variáveis de ambiente

Copie o arquivo `.env` e preencha com suas credenciais do Supabase:

```bash
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

### 2. Banco de dados Supabase

Execute o arquivo `supabase/schema.sql` no SQL Editor do seu projeto Supabase para criar:

- Tabela `profiles` — dados de perfil dos usuários
- Tabela `transactions` — todas as transações financeiras
- Políticas de Row Level Security (RLS)
- Trigger para criação automática de perfil

### 3. Autenticação Supabase

No painel do Supabase, em **Authentication > Settings**:
- Habilite Email Auth
- Configure a URL de redirecionamento para seu domínio

## 📱 Funcionalidades

### Autenticação
- ✅ Login com e-mail e senha
- ✅ Cadastro de novos usuários
- ✅ Recuperação de senha por e-mail

### Dashboard (Tela inicial)
- ✅ Boas-vindas personalizada com nome do usuário
- ✅ Filtro por período: Mensal ou Anual
- ✅ Card de Total de Entradas
- ✅ Card de Total de Saídas
- ✅ Card de Saldo do Período
- ✅ Gráfico de barras por categoria/mês

### Entradas
- ✅ Adicionar nova entrada via modal
- ✅ Categorias: Salário, Auxílio, Renda Extra, Vale Alimentação, Freelance, etc.
- ✅ Filtros por nome, categoria, mês e ano
- ✅ Tabela com nome, categoria, data e valor
- ✅ Total consolidado ao final da tabela
- ✅ Excluir entradas

### Saídas
- ✅ Adicionar nova saída via modal
- ✅ Categorias: Mercado, Delivery, Saúde, Educação, Lazer, Água, Internet, etc.
- ✅ Filtros por nome, categoria, mês e ano
- ✅ Tabela com nome, categoria, data e valor
- ✅ Total consolidado ao final da tabela
- ✅ Top 3 categorias com barra de progresso
- ✅ Excluir saídas

### Interface
- ✅ Cabeçalho com "DS Finanças" à direita e menu hambúrguer à esquerda
- ✅ Sidebar de navegação com menu hambúrguer
- ✅ Bottom navigation bar para dispositivos móveis
- ✅ Design responsivo para mobile e desktop
- ✅ Tema azul/índigo (inspirado no preset b4NdeWejQ)
- ✅ Animações suaves

## 🚀 Executar localmente

```bash
npm install
npm run dev
```

## 🌐 Deploy na Vercel

1. Faça push do código para o GitHub
2. Importe o repositório na Vercel
3. Adicione as variáveis de ambiente no painel da Vercel
4. Deploy automático!

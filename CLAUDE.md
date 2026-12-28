# CLAUDE.md — macroforge-site (subcomponente)

Este arquivo é o **CLAUDE.md específico do site Next.js**. Cobre só particularidades deste subcomponente.

**Hierarquia de CLAUDE.md** (estrutura do projeto inteiro, vista do repo privado `macroforge`):

```
macroforge/CLAUDE.md       ← overview + regras gerais + workflow trabalho↔casa
macroforge/app/CLAUDE.md   ← Android nativo Java
macroforge/site/CLAUDE.md  ← este (Next.js)  — commit no repo macroforge-site público
```

**Contexto geral** (perfil do dev, regras de IA, workflow, convenções de docs) → ver `../CLAUDE.md` (raiz do repo `macroforge` privado).

**Documentação do projeto** (`decisions.md`, `bugs.md`, `issues.md`, `key_facts.md`) → centralizada em `macroforge/docs/project_notes/` no repo privado. **Não duplicar aqui.**

---

## O que é este repo

Site Next.js do MacroForge:
- **Landing page** (`/`)
- **Cadastro e login** — janelas por cima da página (`components/Janela.tsx`), não páginas. `/cadastro` e `/login` só redirecionam para `/?cadastro` e `/?entrar` (o app e o PC ainda abrem `/cadastro`: não tirar do `next.config.ts`)
- **Recuperação de senha** (`/recuperar`) — 3 etapas com código de **8 caracteres** via Resend
- **Painel do cliente** (`/painel`) — o plano em uso, aparelhos conectados, dados, downloads; os outros planos numa janela
- **Planos** (`/planos`) — Pro, Mega e Ultra, só mensal; preço ÚNICO em `lib/precos.ts`
- **Conteúdo** — `/recursos`, `/videos`, `/pc`, `/changelog` (Novidades), `/faq` (Ajuda)
- **Páginas de retorno** (`/sucesso`, `/falha`, `/pendente`) — pós-pagamento
- **API routes** (`/api/*`) — checkout MP, webhook, login, registro, recuperação, reset-device, etc.

---

## Stack

| Item | Valor |
|------|-------|
| Framework | Next.js 16.2.4 (App Router) |
| UI | React 19.2.4 + TypeScript 5 |
| Styling | Tailwind CSS 4 + PostCSS |
| Hosting | Vercel (auto-deploy no push pro `master`) |
| URL produção | `https://macroforge.com.br` (domínio próprio desde 2026-05-20; o `*.vercel.app` continua respondendo, mas não é o endereço oficial — o app Android aponta pro domínio) |

### Dependências principais

```json
"dependencies": {
  "@vercel/analytics": "^2.0.1",
  "bcryptjs": "^3.0.3",      // hash de senhas (10 rounds)
  "mercadopago": "^2.12.0",   // checkout pro + webhook
  "next": "16.2.4",
  "react": "19.2.4",
  "react-dom": "19.2.4",
  "resend": "^6.12.2"         // email transacional
}
```

---

## ⚠️ Next.js 16 — não é o Next que você conhece

**Atenção:** esta é uma versão nova do Next.js, com breaking changes em APIs, convenções e estrutura de arquivos.

- **NÃO** assumir conhecimento prévio (versões 13/14/15). Verificar antes de escrever código.
- **Consultar** `node_modules/next/dist/docs/` (docs locais, instaladas com o pacote) antes de mexer em qualquer API do Next.
- **Respeitar avisos de deprecation** que aparecerem no terminal.

Padrões que **sabemos** que funcionam neste projeto (do código existente):
- App Router (`app/` em vez de `pages/`)
- Server Components por padrão
- Client Components com `"use client"` no topo
- API routes em `app/api/<rota>/route.ts` (named exports `GET`/`POST`/`PUT`/etc.)
- `process.env.<VAR>` em server-side, `process.env.NEXT_PUBLIC_<VAR>` exposto ao client

---

## Variáveis de ambiente esperadas

```bash
# .env.local (NÃO commitar)
SUPABASE_URL=https://fiavpdyrusxzrlrbsztm.supabase.co
SUPABASE_SERVICE_KEY=<segredo — SERVICE_ROLE key do Supabase>
MP_ACCESS_TOKEN=<token do Mercado Pago>
RESEND_API_KEY=<api key do Resend>
NEXT_PUBLIC_SITE_URL=http://localhost:3000  # fallback se faltar
AUTH_JWT_SECRET=<assina o crachá do login; para testar local, qualquer valor aleatório>
```

**Onde cada uma é usada:**
- `SUPABASE_URL` + `SUPABASE_SERVICE_KEY`: 13 API routes (login, registro, checkout, webhook, recuperar-senha, alterar-senha, atualizar-dados, check-email, nova-senha, reset-device, verificar-codigo, etc.)
- `MP_ACCESS_TOKEN`: `/api/checkout` (cria sessão Checkout Pro) + `/api/webhook` (recebe confirmação)
- `RESEND_API_KEY`: `/api/recuperar-senha`, `/api/webhook` (envia email pós-pagamento), `/api/test-email`
- `NEXT_PUBLIC_SITE_URL`: fallback pra URL no `/api/checkout` (em prod é `https://macroforge.com.br`)

**Sem `.env.local`:** site sobe (`npm run dev`), páginas estáticas carregam, mas API routes dão erro 500 (variáveis `!` no TypeScript explodem).

---

## Comandos

```bash
npm install            # instala deps (~300 MB em node_modules)
npm run dev            # dev server em http://localhost:3000
npm run build          # build de produção (gera .next/)
npm run start          # serve o build
npm run lint           # ESLint
```

---

## Pontos de atenção / pegadinhas

### 1. Sessão em sessionStorage (não persiste)
A sessão é guardada em `sessionStorage` (some quando fecha a aba). Ler e gravar só por `app/lib/sessao.ts`: o menu, o painel e as janelas se atualizam juntos. Decisão: ADR-MF-SITE-002. UX trade-off conhecido.

### 2. Resend COM domínio próprio — envia pra qualquer destinatário ✅

> ⚠️ **Corrigido em 2026-08-09.** Esta seção dizia, por 3 meses, que o Resend estava *"sem domínio
> próprio"* e que *"outros usuários não recebem o email"*. **Falso desde 2026-05-20.** O erro
> importa mais do que parece: o `CLAUDE.md` é carregado em toda sessão, então uma afirmação errada
> aqui é **repetida como verdade** em vez de ser reconferida. Ela chegou a barrar uma decisão de
> segurança (confirmação de e-mail como defesa da ISSUE-MF-133), até que o DNS foi medido.

Estado real, medido em 2026-08-09:

```
Resend → Domains       macroforge.com.br · Verified · São Paulo (sa-east-1) · criado há 3 meses
DKIM   resend._domainkey.macroforge.com.br     ✅ chave publicada
SPF    send.macroforge.com.br  TXT             ✅ "v=spf1 include:amazonses.com ~all"
MX     send.macroforge.com.br                  ✅ feedback-smtp.sa-east-1.amazonses.com
DMARC  _dmarc.macroforge.com.br                ✅ "v=DMARC1; p=none; rua=..."
```

Remetente usado em todas as rotas: `MacroForge <noreply@macroforge.com.br>`
(`ativar-trial`, `recuperar-senha`, `webhook` ×2).

**Consequência prática:** e-mail transacional pra cliente funciona. Fluxos que dependiam disso —
confirmação de cadastro, faxina de conta não confirmada, aviso de expiração — estão liberados.

**O que ainda NÃO está resolvido:** entregabilidade. `p=none` é a política DMARC mais fraca (só
observa, não exige nada de quem recebe), então a entrega ainda depende de reputação do remetente.
Antes de usar e-mail como **portão** (ex.: apagar conta não confirmada em 24 h), confira na aba
**Emails** do Resend se os envios reais estão como *Delivered* — senão você apaga cliente legítimo
cujo e-mail caiu em spam.

### 3. Spam no Outlook — resolvido

`BUG-FR-004` (e-mails caindo em spam no Outlook por falta de DMARC) está **🟢 resolvido** no
`bugs.md` do repo privado, e o DMARC está publicado (ver bloco acima). Reabrir só se aparecer
relato novo de usuário.

### 4. Sessão de pagamento — webhook é a fonte da verdade
A sessão de pagamento do MP gera redirect pras páginas `/sucesso`, `/falha`, `/pendente`. **NÃO confiar nesses redirects** pra confirmar pagamento — usuário pode fechar a aba antes. **Confiar só no webhook** (`/api/webhook`) que dispara independente do redirect.

### 5. Validação no client + no server
Toda validação (email único, força de senha, etc.) precisa rodar **no servidor** também — client-side é só pra UX. API routes não devem confiar em validação só do front.

---

## Estrutura de pastas

```
site/
├── app/
│   ├── page.tsx                 ← landing
│   ├── layout.tsx               ← layout raiz
│   ├── recuperar/page.tsx
│   ├── painel/page.tsx
│   ├── planos/page.tsx
│   ├── sucesso/page.tsx
│   ├── falha/page.tsx
│   ├── pendente/page.tsx
│   ├── recursos/ videos/ pc/ changelog/ faq/   ← conteúdo
│   ├── lib/                     ← precos, sessao, licencas, videos, novidades, pc, app-versoes
│   ├── components/              ← Header, MenuDaConta, Janela*, Quadro, Rodape, etc.
│   └── api/
│       ├── login/route.ts
│       ├── registro/route.ts
│       ├── recuperar-senha/route.ts
│       ├── verificar-codigo/route.ts
│       ├── nova-senha/route.ts
│       ├── alterar-senha/route.ts
│       ├── atualizar-dados/route.ts
│       ├── check-email/route.ts
│       ├── reset-device/route.ts
│       ├── checkout/route.ts
│       ├── webhook/route.ts
│       └── test-email/route.ts
├── public/
│   └── icon.png
├── package.json
├── tsconfig.json
├── next.config.ts
├── eslint.config.mjs
├── postcss.config.mjs
└── CLAUDE.md                    ← este arquivo
```

---

## Convenções

- **PT-BR** em todo conteúdo visível (textos, labels, mensagens de erro pro usuário)
- **TypeScript** sempre (`.ts` / `.tsx`, evitar `.js`)
- **Tailwind utility classes** (evitar CSS-in-JS ou CSS separado a menos que necessário)
- **API routes**: validar input no início, retornar 400 com mensagem clara em PT-BR; usar `try/catch` com 500 amplo no fim

---

## Versão nova do app (aviso de atualização + /changelog)

A lista de versões do app fica em **`app/lib/app-versoes.ts`** (`HISTORICO`, mais nova no topo). Ela alimenta:
- `/api/app-version` — o app lê: avisa "Versão X disponível" quando o `versionCode` daqui é maior que o dele, e mostra o
  histórico na tela Sobre;
- a página pública `/changelog`.

A cada release: acrescentar a versão no topo do `HISTORICO` (versionCode igual ao do `app/app/build.gradle.kts`, texto
em PT-BR para o cliente, `data` opcional) **só depois que o Google aprovar a produção** — antes disso o aviso manda o
cliente para a Play sem atualização lá. Versão que só foi para o teste interno não entra sozinha: as novidades dela vão
junto na próxima (ex.: a 1.3.4 reúne a 1.3.3).

---

## Onde registrar mudanças no site

Decisões, bugs, e tarefas relacionados ao site vão pro repo **privado `macroforge`**:
- `docs/project_notes/decisions.md` — usar prefixo `ADR-MF-SITE-NNN`
- `docs/project_notes/bugs.md` — usar tag `[SITE]` no título
- `docs/project_notes/issues.md` — usar tag `[SITE]` no título
- `docs/notes.md` — adicionar entrada cronológica

**Não duplicar essas docs aqui no `macroforge-site` público** (a menos que algum dia o site vire um produto separado).

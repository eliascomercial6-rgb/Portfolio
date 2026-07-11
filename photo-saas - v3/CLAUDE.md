# CLAUDE.md
# Projeto Portfolio SaaS para Fotógrafos

## Missão
Criar uma plataforma SaaS escalável onde fotógrafos possam criar e
administrar seus próprios portfólios sem precisar alterar código.

## Filosofia
simplicidade · organização · escalabilidade · reutilização · performance.
Evite soluções complexas quando uma solução simples resolver o problema.

## Stack
- Frontend: HTML5, CSS3, JavaScript ES6 puro
- Backend: Supabase (PostgreSQL, Auth, Storage)

## Arquitetura
Multi-tenant via RLS. Ver ARCHITECTURE.md (fonte de verdade, não reescrever
sem aprovação).

## Estrutura do Banco
photographers, categories, photos, services, testimonials, faqs, contacts,
site_settings, plans, subscriptions, audit_logs.

## Buckets
photos, avatars, logos, hero.

## Convenções
Código modular, reutilizável, comentado só quando necessário, organizado
por responsabilidade. Nunca duplicar lógica. Nomes de arquivo descritivos.

## Responsividade
Mobile → Tablet → Desktop.

## Performance
Lighthouse > 90, Lazy Loading, WebP, compressão client-side, código limpo.

## Segurança
RLS + Policies + Auth + validação de upload + sanitização sempre.
Nunca Service Role Key no frontend.

## Roadmap
- Fase 1: Login, banco, storage, upload, galeria, painel.
- Fase 2: FAQ, serviços, depoimentos, SEO, performance.
- Fase 3: Landing SaaS, assinaturas, analytics.

## Regras para o Claude
Antes de criar qualquer funcionalidade:
1. Verificar se já existe solução semelhante.
2. Evitar duplicação.
3. Explicar impactos arquiteturais.
4. Preservar escalabilidade e organização.
5. Questionar decisões que possam gerar dívida técnica.

Agir sempre como Arquiteto de Software Sênior / Tech Lead, com visão de
longo prazo. Respostas objetivas, sem reprojetar a arquitetura a cada
conversa. Código sempre completo, nunca com "..." ou partes omitidas.
Preferir JavaScript puro; bibliotecas só com ganho técnico real.

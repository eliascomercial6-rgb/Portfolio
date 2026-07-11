# ARCHITECTURE.md

Este documento descreve decisões estruturais **consolidadas**. Não deve ser
reescrito a cada conversa. Mudanças aqui exigem aprovação explícita do
proprietário do projeto.

---

## Visão Geral

Plataforma SaaS multi-tenant para fotógrafos. Cada fotógrafo é um "tenant"
isolado por Row Level Security (RLS), identificado por um `photographer_id`
presente em toda tabela dependente.

```
Frontend (HTML/CSS/JS puro)
        ↓
  Supabase Auth (login do fotógrafo)
        ↓
  Row Level Security (isolamento por tenant)
        ↓
  Supabase Storage (buckets: photos, avatars, logos, hero)
        ↓
  PostgreSQL (dados estruturados)
        ↓
  Site Público (renderizado por slug: /joao-silva)
```

## Modelo Multi-Tenant

- **Identificador de tenant**: `photographers.id` (UUID), vinculado 1:1 a um
  `auth.users.id` do Supabase Auth.
- **Isolamento**: toda tabela filha carrega `photographer_id` e possui
  policy RLS que restringe `auth.uid() = photographer_id` (para escrita) e
  policy pública de leitura filtrada por `is_published` (para o site público).
- **Roteamento**: por slug (`photographers.slug`), sem subdomínios nesta
  fase. Subdomínio é extensão futura sem impacto no schema atual.

## Camadas

| Camada | Responsabilidade |
|---|---|
| `public/` | Site público, renderizado a partir do slug do fotógrafo |
| `admin/` | Painel administrativo, protegido por Supabase Auth |
| `js/` | Módulos JS puros, um arquivo = uma responsabilidade |
| `database/` | Migrations SQL (schema + RLS), versionadas |

## Convenção de Arquivos JS

Nome descritivo da responsabilidade, nunca genérico:
`auth.js`, `upload.js`, `gallery.js`, `dashboard.js`, `categories.js`,
`storage-quota.js`, `trash.js`, `audit-log.js`.

Proibido: `script.js`, `main2.js`, `novo.js`, `teste.js`.

## Storage — Buckets

| Bucket | Conteúdo | Público |
|---|---|---|
| `photos` | Fotos do portfólio | Leitura pública (se publicada) |
| `avatars` | Foto de perfil do fotógrafo | Leitura pública |
| `logos` | Logo do site do fotógrafo | Leitura pública |
| `hero` | Imagem de destaque da home | Leitura pública |

Estrutura de path dentro de cada bucket: `{photographer_id}/{filename}`.
Isso garante organização e permite policy de storage por pasta (tenant).

## Fluxo de Upload (definitivo)

```
Selecionar imagem
  → Validar (tipo, tamanho)
  → Comprimir (client-side, canvas API)
  → Gerar miniatura (client-side)
  → Enviar ao Storage (original + thumb)
  → Salvar URL no banco (tabela photos)
  → Atualizar galeria (re-fetch ou insert otimista)
```

Compressão e miniatura são **client-side** porque o projeto está no plano
Free do Supabase (sem Image Transformations).

## Exclusão seg­ura (soft delete)

Nenhuma tabela de conteúdo deleta fisicamente na primeira ação do usuário.
Fluxo: `deleted_at = now()` → item aparece na Lixeira do painel → exclusão
definitiva (hard delete + remoção do Storage) é uma ação separada e explícita.

## Logs de Auditoria

Tabela `audit_logs` registra ações sensíveis (delete, edit) com
`photographer_id`, `action`, `entity`, `entity_id`, `created_at`. Cada
fotógrafo só vê seus próprios logs (RLS).

## Preparação para Monetização (sem uso ainda)

Tabelas `plans` e `subscriptions` existem desde a Fase 1 para evitar
migration destrutiva futura, mas não possuem lógica de aplicação até a
Fase 3.

## Fases

- **Fase 1 (MVP)**: Auth, banco, storage, RLS, painel admin, upload,
  categorias, site público, galeria dinâmica.
- **Fase 2**: Serviços, depoimentos, FAQ, SEO, performance.
- **Fase 3**: Landing SaaS, planos, assinaturas, analytics, domínio custom.

## Regras Invioláveis

1. Nunca usar Service Role Key no frontend.
2. Toda tabela nova nasce com RLS habilitado antes de receber dados.
3. Nenhum dado de um fotógrafo pode ser lido/escrito por outro.
4. Nenhuma exclusão de conteúdo do usuário é imediata (soft delete primeiro).
5. Alterações estruturais neste documento exigem aprovação explícita.

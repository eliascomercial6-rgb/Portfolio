# TODO.md

## Fase 1 — MVP

- [x] Criar projeto Supabase
- [x] Criar banco de dados (schema.sql)
- [x] Configurar Storage (buckets)
- [x] Criar autenticação (auth.js)
- [x] Configurar RLS (rls_policies.sql)
- [x] Desenvolver painel administrativo (admin/)
  - [x] Dashboard
  - [x] Fotos (gestão de metadados + lixeira; envio de arquivo no próximo passo)
  - [x] Categorias
  - [x] Perfil
  - [x] Configurações
  - [x] Logout
- [x] Implementar upload de imagens (upload.js — validar, comprimir, gerar miniatura, enviar, salvar, atualizar galeria)
- [x] Criar galeria dinâmica (gallery.js)
- [x] Desenvolver site público (public/index.html — home, sobre, galeria, contato)
- [ ] Controle de armazenamento (storage-quota.js)
- [ ] Exclusão segura / Lixeira (trash.js)
- [ ] Logs de auditoria (audit-log.js)
- [~] Backup — adiado por decisão do usuário (plano Free, sem infraestrutura de cron ainda). Risco conhecido: sem backup automático do Supabase nesta fase; retomar ao migrar para plano pago ou ao introduzir alguma automação (Fase 3).

## Fase 2

- [ ] Serviços
- [ ] Depoimentos
- [ ] FAQ
- [ ] SEO completo
- [ ] Performance / Lighthouse

## Fase 3

- [ ] Landing Page do SaaS
- [ ] Planos e assinaturas
- [ ] Analytics
- [ ] Domínio personalizado

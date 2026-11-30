# Tratativas por Motorista Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar indicadores consolidados e uma aba administrativa para acompanhar tratativas por motorista.

**Architecture:** Persistir o estado por evento de ocorrência em uma nova tabela, expor listagem/atualização pelos stores e API, agregar o semáforo na torre e renderizar a nova experiência na gestão. Eventos antigos recebem `pending` por padrão, sem migração destrutiva de dados.

**Tech Stack:** Python 3, SQLite, PostgreSQL/Supabase, HTTP server nativo, JavaScript e CSS sem framework.

**Spec:** `docs/superpowers/specs/2026-11-30-tratativas-motoristas.md`

## Global Constraints

- Estados aceitos: `pending`, `in_progress`, `completed`.
- Prioridade visual: `pending` > `in_progress` > `completed` > neutro.
- Somente ocorrências vigentes entram no cálculo; baixas estornadas são ignoradas.
- Administrador e operador escrevem; auditor somente lê.
- Não publicar nem aplicar migração remota sem autorização explícita.

## Review Focus

- Evento antigo sem linha de tratativa deve aparecer como pendente.
- Evento estornado não pode manter indicador vermelho.
- Estado ou evento inválido deve ser rejeitado sem alteração parcial.
- Auditor não pode atualizar uma tratativa.
- Motorista sem ocorrência deve manter indicador neutro e layout estável.

---

### Task 1: Regra consolidada da torre

**Files:**
- Modify: `conrado/tower.py`
- Test: `tests/test_tower.py`

**Interfaces:**
- Consumes: eventos com `treatment_state` opcional.
- Produces: `driver.treatments = {status, pending, in_progress, completed, total}` e totais equivalentes.

- [ ] Escrever testes que cubram prioridade, neutro e evento estornado; executar e confirmar RED.
- [ ] Implementar a agregação mínima em `build_tower`; executar testes e confirmar GREEN.
- [ ] Commitar a tarefa.

### Task 2: Persistência SQLite e PostgreSQL

**Files:**
- Modify: `conrado/store.py`
- Modify: `conrado/postgres_store.py`
- Create: `infra/supabase/010_issue_treatments.sql`
- Test: `tests/test_store.py`
- Test: `tests/test_postgres_store.py`

**Interfaces:**
- Produces: `issue_treatments(driver_id=None)` e `update_issue_treatment(event_id, state, note, actor)`.
- Produces: `tower_raw()` com `treatment_state` nos eventos.

- [ ] Escrever testes de listagem legada, atualização, validação, auditoria e SQL PostgreSQL; confirmar RED.
- [ ] Criar schema/migração e implementar os dois stores; confirmar GREEN.
- [ ] Commitar a tarefa.

### Task 3: API autenticada

**Files:**
- Modify: `conrado/gestao.py`
- Test: `tests/test_gestao.py`

**Interfaces:**
- Produces: `GET /api/admin/treatments` e `POST /api/admin/treatments/{event_id}`.

- [ ] Escrever testes de autenticação, leitura, atualização e bloqueio do auditor; confirmar RED.
- [ ] Implementar as rotas com o contrato dos stores; confirmar GREEN.
- [ ] Commitar a tarefa.

### Task 4: Interface da torre e aba Tratativas

**Files:**
- Modify: `web/gestao.html`
- Modify: `web/assets/gestao.js`
- Modify: `web/assets/tower.css`
- Create: `web/assets/treatment-status.js`
- Test: `tests/js/test_treatment_status.js`
- Test: `tests/test_tower.py`

**Interfaces:**
- Consumes: `driver.treatments` e API de tratativas.
- Produces: indicador acessível na frota e painel filtrável/editável.

- [ ] Escrever testes JS para rótulo/prioridade e smoke HTML; confirmar RED.
- [ ] Implementar módulo, marcação, estilos responsivos e integração da API; confirmar GREEN.
- [ ] Executar suites Python e JavaScript completas.
- [ ] Commitar a tarefa.

### Task 5: Versão e preparação de release

**Files:**
- Modify: arquivos de versão já usados pelo projeto.
- Test: verificador de consistência existente.

**Interfaces:**
- Consumes: tarefas 1–4 concluídas.
- Produces: release candidate local pronto para revisão, sem publicação.

- [ ] Atualizar a versão candidata conforme convenção atual e executar o verificador.
- [ ] Executar todas as suites e revisar a migração.
- [ ] Commitar a preparação local.

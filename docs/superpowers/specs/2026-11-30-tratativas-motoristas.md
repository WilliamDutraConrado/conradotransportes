# Tratativas por motorista — desenho aprovado

## Objetivo

Evoluir o DutraTracking para uma visão operacional inspirada em Lincros e Ravex, preservando a identidade DutraLog e a torre atual. Cada motorista deve exibir a situação consolidada das ocorrências, e uma nova aba deve permitir ao time acompanhar e atualizar cada tratativa.

## Regras de situação

- **Vermelho pulsante:** existe ao menos uma ocorrência ainda não iniciada (`pending`).
- **Amarelo fixo:** não há pendência sem início, mas existe ao menos uma tratativa em andamento (`in_progress`).
- **Verde fixo:** todas as ocorrências vigentes do motorista foram concluídas (`completed`).
- **Neutro:** o motorista não possui ocorrência vigente.

Ocorrências vigentes são baixas atuais com situação `partial`, `refused` ou `occurrence`; eventos estornados não entram no indicador.

## Experiência administrativa

- A lista de motoristas da torre mostra a bolinha, o rótulo e a contagem resumida.
- A aba **Tratativas** possui cards de resumo, filtros por motorista/situação e uma lista detalhada com viagem, NF-e, cliente, tipo, motivo, horário e observação administrativa.
- Administrador e operador podem mover uma tratativa entre `pending`, `in_progress` e `completed` e registrar uma observação curta.
- Auditor pode consultar, mas não alterar.
- Toda mudança registra ator e horário e entra na auditoria existente.

## Persistência e compatibilidade

- Uma tabela própria liga o estado da tratativa ao evento de entrega; eventos antigos sem registro aparecem como `pending`.
- SQLite e PostgreSQL/Supabase expõem o mesmo contrato.
- A torre continua funcionando se não houver ocorrências ou registros de tratativa.
- A publicação exige aplicar a migração PostgreSQL antes do deploy da aplicação.

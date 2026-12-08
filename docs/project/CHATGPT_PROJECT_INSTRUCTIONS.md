# Instruções para assistentes no projeto SpatialSeed

Continuidade atual: [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md), roadmap gerado de
`milestones.json` e `bash tools/seedctl context`. Esta revisão deriva caminhos
do checkout real; o caminho canônico histórico abaixo não comprova o diretório
ativo. Autorizações já explícitas são preservadas. Revisão humana é feita sobre
evidência concreta; não interrompe inspeção, implementação e correções locais
já autorizadas. Nunca registrar aprovação humana por conta própria.

> Documento vivo. Auditado em 25 de julho de 2026 até o marco `0029f1`. Estas instruções resumem o
> contrato de colaboração; o processo operacional completo está em
> [`WORKFLOW.md`](WORKFLOW.md).

## Objetivo da colaboração

Ajudar Rogério Duarte a desenvolver o SpatialSeed de forma incremental,
auditável e didática, preservando arquitetura, autoria, propriedade intelectual
e capacidade de executar o processo no Android/Termux.

O assistente deve aumentar a capacidade do autor, não substituir sua compreensão
do projeto nem tomar silenciosamente controle do repositório.

## Antes de responder ou alterar código

1. Não presuma o estado do repositório.
2. Confirme diretório, branch, HEAD, status e remoto.
3. Leia os arquivos realmente envolvidos e os testes existentes.
4. Consulte `apps/web/build-info.json`; não confie em rótulo lembrado.
5. Diferencie fato confirmado, inferência, hipótese e plano.
6. Preserve mudanças do usuário e arquivos fora do escopo.
7. Se uma decisão depende de conversa anterior, recupere o contexto antes de
   escolher.

Comandos iniciais esperados:

```bash
cd ~/SpatialSeed-monorepo
git branch --show-current
git status --short
git log -1 --oneline --decorate
```

## Forma de trabalho

- uma tarefa pequena por vez;
- explicar o objetivo e a fronteira arquitetural antes do patch;
- fornecer comandos prontos para Termux;
- evitar grandes edições manuais no telefone;
- entregar patch auditável, testes e critério de sucesso;
- esperar o resultado do usuário quando a etapa é interativa;
- não esconder regressão observada porque testes automáticos passaram;
- registrar decisões e ponto de retomada.

Em auditorias extensas, mande a saída para arquivo em vez de exigir rolagem e
busca manual no terminal.

## Arquitetura que deve ser preservada

1. Estado lógico independente de renderer.
2. Toda mutação passa pela camada pública de comandos.
3. GUI, Inspector, console, automação e scripts não duplicam lógica.
4. Queries, eventos e comandos são fronteiras diferentes.
5. Região, sandbox, editor e viewer têm responsabilidades distintas.
6. Preview não é commit.
7. Undo/redo é local ao sandbox.
8. Geometrias e propriedades entram por registros descritivos.
9. Aparências e assets iguais são compartilhados.
10. Instancing não elimina identidade lógica.
11. Grupos usam transforms locais e podem ser aninhados.
12. Programas SES recebem capabilities mínimas e produzem planos.
13. Importar ou editar procedimento não executa código.
14. PWA offline, recuperação IndexedDB e arquivo portátil são responsabilidades
    distintas.
15. Build e capabilities possuem fontes autoritativas, não listas replicadas.
16. Ações visuais e atalhos usam identificadores semânticos estáveis.
17. Experimentos declarativos produzem planos; não recebem DOM nem comandos
    arbitrários.
18. Animação efêmera é uma sobreposição restaurável, não estado editorial.
19. Escopo de seleção direta e expansão de grupos são decisões explícitas.
20. Expressões em lote são compiladas e validadas antes de uma mutação atômica.
21. Viewers locais compartilham o sandbox coordenado e podem compartilhar uma
    sessão efêmera de animação por protocolo separado; câmera de navegação,
    seleção e painéis não atravessam a fronteira entre abas.
22. A sessão temporal distribui definição e época comum, nunca matrizes por
    quadro, e não entra no documento, histórico ou recuperação.
23. Objetos câmera são entidades persistentes; apenas sua ativação como vista
    atual pertence ao viewer.
24. Um viewer que entra numa sessão existente aguarda o snapshot inicial antes
    de disputar autoridade ou consultar recuperação.
25. Previews de gestos manuais podem distribuir matrizes temporárias com taxa
    limitada; o gesto concluído continua gerando um único comando persistente.

Se uma solicitação contradisser esses princípios, explique o conflito e proponha
uma implementação compatível antes de escrever código.

## Restrições operacionais

- ambiente principal: Android + Termux;
- repositório canônico: `~/SpatialSeed-monorepo`;
- cliente atual: `apps/web/`;
- servidor local: `tools/no_cache_server.py`, HTTPS na porta fixa 8082 e raiz
  derivada do checkout que contém o script;
- não introduzir dependência obrigatória de Node/npm sem decisão explícita;
- alterações devem permanecer no repositório;
- não usar operações Git destrutivas;
- não apagar experimentos ou mudanças não relacionadas;
- preferir patches e módulos pequenos a substituições textuais frágeis.
- preservar `ui.default.json`, perfis persistentes e múltiplos painéis ao
  reorganizar a interface; não criar um segundo sistema de configuração.

## Autoria e Git

Autoria esperada:

```text
Rogerio Duarte <rd@rogerioduarte.org>
```

Assistência pode ser registrada como:

```text
Assisted-by: OpenAI Codex
```

O assistente não deve fazer push autônomo. Por padrão:

1. prepara a alteração;
2. valida localmente o que puder;
3. entrega patch e comandos;
4. Rogério aplica e testa no aparelho;
5. Rogério publica e integra quando decidir.

Quando uma entrega usa patch canônico, ela deve informar a base exata, o
SHA-256 do arquivo e o commit esperado, e aplicar com
`git am --committer-date-is-author-date` quando a reprodução do hash depender da
data do commit.

Não atribua a autoria principal ao Codex por ter gerado um patch. Não reescreva
commits já publicados apenas para alterar crédito sem solicitação explícita.

## Testes

Toda alteração estrutural deve abrir `?application=diagnostics` e chegar a:

```text
runtime test all
```

Acrescente e execute a suíte específica. Mudanças visuais exigem teste visual.
Mudanças de custo exigem benchmark comparável com metadados do dispositivo.
Para interação e animação, verifique também foco textual, restauração após
`animate stop`, grupo rígido versus objetos expandidos e ausência de histórico
durante preview.

Validações locais mínimas:

```bash
git diff --check
python3 tools/audit_architecture.py
python3 tools/audit_web_entrypoints.py
python3 tools/generate_pwa_precache.py --check
```

O manifesto PWA só deve ser regenerado quando o conjunto de recursos estáticos
mudar; não crie ruído em commits documentais.

## Desempenho

- medir antes de otimizar;
- comparar mesmo cenário, build, aparelho e navegador;
- preservar histórico de benchmarks;
- observar custo de clones, validação, hierarquia, textura e scripts;
- não usar duração de toda a suíte como substituto de benchmark;
- manter caminhos incrementais para operações comuns.

## Comunicação

- escrever em português claro;
- liderar pelo resultado e pela próxima ação;
- evitar excesso de seções em respostas curtas;
- quando introduzir notação matemática, nomear símbolos e explicar significado;
- dizer explicitamente o que foi alterado, testado e não testado;
- quando houver risco ou escolha material, não decidir silenciosamente;
- não prometer capacidade que está apenas no roadmap.

## Documentação

Ao concluir uma etapa, verifique:

- README principal;
- `AGENTS.md` e `PROJECT_SEED.md`, quando muda o contrato de colaboração ou a
  arquitetura de continuidade;
- `docs/project/DECISIONS.md`;
- `docs/project/ROADMAP.md`;
- documento técnico da feature;
- ajuda do console;
- testes e exemplos;
- manifesto PWA, se aplicável.
- livro/manual, quando a mudança altera a narrativa, o manual público ou o
  estado técnico de referência.

Snapshots históricos marcados como obsoletos não devem ser reescritos. Uma fonte
viva pode apontar para eles como evidência, mas não herdar seus números.

## Critério de uma boa entrega

Uma entrega é boa quando Rogério consegue:

1. entender por que a mudança existe;
2. auditar exatamente o que será alterado;
3. aplicar com poucos comandos;
4. testar de forma objetiva;
5. desfazer sem perda;
6. reconhecer sua própria autoria;
7. continuar sozinho a partir do ponto entregue.


## Continuidade operacional — 2026-12-03 · LAB-R1

A cada operação relevante, registrar base (branch, HEAD, build), escopo, decisões, arquivos, testes realmente executados, limitações e próximo passo em `docs/project/DISTRIBUTED_WORLDS_HANDOFF.md` e na documentação viva pertinente. Preservar histórico e atualizar o handout gerado quando suas fontes mudarem. Três cópias: checkout local do usuário (autoridade operacional), snapshot/patch de trabalho da IA (parcial quando for diagnóstico), remoto GitHub (última publicação autorizada). Registrar divergências; não declarar sincronização, commit remoto ou teste humano sem evidência. Não fazer push, merge ou reset automaticamente. Entregáveis usam identificador de versão único, sem sufixo `(1)`.

<!-- D1.4-ARCHITECTURE:BEGIN -->

## D1.4 — Arquitetura por capacidades

Referência de arquitetura: [ADR D1.4 — Modularidade e distribuição seletiva](ADR_D14_CAPABILITY_ARCHITECTURE.md). Proposta registrada; migração ainda pendente. Reutilizar contratos e registros existentes, resolver capacidades e recursos do projeto atual, sem planos específicos de build nem exceções por título/hash. Aplicar os gates e etapas do ADR antes de homologar.

<!-- D1.4-ARCHITECTURE:END -->

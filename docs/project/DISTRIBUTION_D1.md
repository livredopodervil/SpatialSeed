# D1.1 — SpatialSeed Distribution Runtime (experimental)

Concepção: Rogério Duarte. Implementação assistida por ChatGPT. Base: commit I5.4l `0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`, registrado na auditoria Harpa R2. R4 foi confirmado pelo usuário; sua publicação não é alterada por D1. A cópia do agente contém apenas sete arquivos reais de contexto I5.4l, não o checkout integral. Não confundir as três cópias.

## Implementado nesta entrega

- `tools/export_standalone_d1.py`: exportador CLI, lendo um commit Git imutável. Seleciona uma entrada do catálogo `spatialseed.player-index/1`, gera um catálogo de uma entrada, mantém o protocolo e a UI interna do Player. A abertura exige clique; URLs de HTML explícitas; o perfil runtime não instala PWA. O pacote tem `index.html` na raiz.
- Fechamento transitivo conservador por referências literais, import map Three.js, HTML, CSS, JSON, glTF/GLB e raízes dinâmicas declaradas. O manifesto PWA não é a fonte do inventário. Recursos de personagens conhecidos do R4 são omitidos **somente** para a Harpa. Os avisos de licença dos diretórios ancestrais e o SoundFont da Harpa são preservados. `--asset` permite declarar uma dependência computada que não foi descoberta.
- ZIP candidato com inventário, hashes, motivos de inclusão, dependências não resolvidas, referências computadas, recursos externos e lista de assets a revisar. Importação literal relativa obrigatória ausente interrompe o empacotamento. A varredura heurística não equivale a parser JS e pode produzir falsos positivos ou negativos. A execução dinâmica permanece necessária.
- Snippet DIV/iframe, hospedagem HTTP local com caminhos aninhados, rejeição de diretórios e trace de requisições sem parâmetros de consulta. Não habilita acessos externos arbitrários, não altera a segurança do Worker SES. O iframe interno e o Player precisam compartilhar origem. Para embed remoto, use URL HTTPS explícita do pacote hospedado; permissões de áudio/sensores dependem também da página hospedeira.
- `tools/test_export_standalone_d1.py`: seis testes sintéticos de fechamento, perfil Harpa vs jogo, GLB com textura externa, avisos, falha sem módulo, raiz explícita, paths inseguros e servidor estrito/trace. Sintaxe JS das modificações verificada nos arquivos reais recuperados.

## Executar no worktree D1

```sh
cd "$HOME/SpatialSeed-D1"
python -B tools/test_export_standalone_d1.py
python -B tools/export_standalone_d1.py --list
python -B tools/export_standalone_d1.py --project harpa-geometrica-i51.stage.json --serve
```

Servidor: `http://127.0.0.1:8965/project/index.html` e `http://127.0.0.1:8965/embed.html`. Segundo candidato: `python -B tools/export_standalone_d1.py --project corredor-orbital-neon-r1.stage.json --serve --port 8966`. Cada candidato tem auditoria e snippet em Download. Se algum caminho estiver ausente, enviar a auditoria sem forçar o build. Após testar, encerrar o servidor com Ctrl-C e enviar o trace HTTP JSONL. Verificar ações de edição musical, salvar/reabrir, MIDI, SoundFont, sensores, navegação, tela cheia, inicialização fria, incorporação. A cena de jogo deve verificar controles, recursos, música e reinício. Trace de uma sessão não é prova de que arquivo não observado é dispensável.

## Pendências e critérios de aceitação

D1.1 não garante mínimo semântico: o runtime atual importa partes do editor, jogos e diagnósticos, inclusive código compartilhado. Não se afirma que todo projeto arbitrário possa ser exportado ainda. A CLI suporta entradas do catálogo; projetos importados/alterados no navegador e pacotes com recursos próprios precisam de manifesto de capacidades e raízes explícitas. Não é um arquivo HTML único; módulos ES, Worker, fetch e SoundFont exigem tratamento próprio. Não há integração com menu do Studio, API JS do host ou Web Component nesta versão. Licenças não homologadas. Não publicar candidatos antes do teste real.

Próximos passos: (1) executar Harpa e um jogo no Android, auditar arquivos/tempo/erros no servidor estrito; (2) revisar referências dinâmicas, criar contrato versionado de capacidades e recursos, separar importações de editor/jogo por capacidades efetivas, sem quebrar runtime; (3) adicionar exportação da cena ativa e UI no Player/Studio a partir do núcleo comum, projeto importado e arquivos locais; (4) componente `<spatialseed-player>` com API de eventos, ciclo de vida e isolamento; (5) HTML único quando tecnicamente compatível; (6) testes de regressão completos, licenças, tamanho e desempenho, atualização do roadmap e AGENTS.md na base real após revisão. Manter R4 como baseline, medir antes e depois. Nenhum commit/push/merge/publicação automática.

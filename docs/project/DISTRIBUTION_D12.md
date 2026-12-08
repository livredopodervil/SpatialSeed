# D1.2 — Exportação a partir do catálogo (candidato)

Concepção e direção: Rogério Duarte. Desenvolvimento assistido por ChatGPT. Base verificada do contexto recuperado I5.4l: `0872f8c4d03295d77d7e2b10b2b73336f6b3ff62`. Preservar R4, checkout original e versão remota. Não há publicação nesta etapa.

## Contrato

A interface `apps/web/player/index.html` oferece **Exportar projeto** ao lado de Jogar. `player.mjs` passa a fonte selecionada, o título e o caminho à interface `distribution-export.mjs`. O núcleo de resolução continua sendo `tools/export_standalone_d1.py`; o gerador `tools/build_distribution_plans_d12.py` materializa planos pequenos por projeto a partir do commit Git. Os planos contêm inventário, motivos, hashes, alterações da distribuição e auditoria. Não são cópias completas dos arquivos do projeto. O browser obtém os arquivos necessários por HTTP(S), verifica seus hashes e gera ZIP (deflate-raw se suportado; store caso contrário), ou grava a mesma estrutura em diretório novo com a API File System Access. O HTML de incorporação referencia o `index.html` da distribuição já hospedada; não é uma distribuição independente. O ZIP e o diretório são autônomos em relação ao site original, mas exigem servidor HTTP(S) para ES modules/Workers. O exportador não faz upload.

Planos são gerados para entradas do catálogo estático e vinculados à versão da fonte. Fonte nova, importada ou alterada é recusada explicitamente, não substituída pela versão antiga. A análise ainda é estática e conservadora: não se garante conjunto mínimo semântico nem cobertura de todas as referências dinâmicas. O runtime partilhado continua importando componentes de editor e jogo. O plano pode ser bloqueado se uma dependência obrigatória não for resolvida. Cada plano registra dependências dinâmicas e licenças pendentes. A exclusão dos modelos é restrita à Harpa conforme R4. Um trace isolado não prova que um recurso é dispensável.

## Uso

```sh
cd "$HOME/SpatialSeed-D1"
python -B tools/build_distribution_plans_d12.py
python -m http.server 8967 --bind 127.0.0.1
```

`http://127.0.0.1:8967/apps/web/player/index.html` — escolha um projeto e toque Exportar projeto. A preparação dos planos é uma etapa de build, não um serviço Python requerido durante a exportação. No GitHub Pages, publicar os planos e a mesma versão dos arquivos servidos (somente após aprovação). O índice gerado fica em `apps/web/player/distribution-plans/index.json`; planos têm nomes endereçados por conteúdo. Não adicionar os planos ao precache geral; revisar o gerador PWA e o ciclo de versão antes de publicar. O navegador precisa de contexto seguro para SHA-256 (localhost ou HTTPS). A API de gravação em diretório não está presente em todos os navegadores; use ZIP e extração como alternativa.

## Testes e próximos passos

Testes sintéticos Python: preservação do inventário e dos hashes, Harpa vs jogo, bloqueio de importações ausentes e exclusão da própria UI de exportação do produto. Testes Node/Python: SHA-256, CRC32, caminhos, ZIP com nomes Unicode, entradas vazias, compressão e leitura cruzada. Sintaxe das alterações no Player real I5.4l recuperado. Não há validação integral do motor no ambiente do agente. Validar Harpa e jogo no Termux, Android e hospedagem, com auditoria e licenças. Se necessário, exportar `index.json` e plano bloqueado para diagnóstico.

Próxima fase: (1) contrato de capacidades versionado e descoberta de recursos dinâmicos; (2) seleção e análise de projeto ativo/importado, com assets; (3) desmembramento de módulos comuns para redução real de runtime; (4) HTML autocontido, com bundling de ES modules, Workers e SES, virtualização de assets, validação offline e sem servidor; a opção está visível, porém desabilitada, sem falso HTML standalone; (5) player incorporável com API e múltiplas instâncias; (6) gates PWA e licenças. D1.2 não substitui a CLI D1.1. Não realizar commit, push, merge nem publicação sem autorização.

# Guia de autoria de cenas — P4B3

1. Confira build em `apps/web/build-info.json`; não use APIs de outra versão. Leia `LANGUAGE_SPEC.md` e `LANGUAGE_API.json`.
2. Descreva ambiente, dimensões, espaços, objetos e relações. Separe aquilo que é geometria do comportamento futuro. Use Y vertical, XZ horizontal; posição local quando há pai.
3. Consulte catálogo real `runtime query geometry.catalog {}`. Gere `.ss` com `program`, identificadores JavaScript temporários, `spatial.domain`, `spatial.room`, `spatial.create`. Use parâmetros explícitos, loops pequenos e determinísticos. Para cenas repetitivas, crie funções de composição dentro do programa; não invente catálogo de assets.
4. Em um projeto novo, use Abrir script no console, execute, `plan status` e `plan commit`. Use `plan discard` se o plano não corresponder à intenção. Verifique o resultado visual; salve o documento pelo editor. Nunca executar automaticamente código remoto.
5. Consulte a hierarquia e os domínios pela CLI. Obtenha os IDs reais do resultado, consulte `scene.domain.contains` com pontos internos, externos e limítrofes. Salve e reabra, reconsulte os IDs de ocorrência e repita. Compare os invariantes. O mesmo arquivo não é ainda um stage jogável do Gamebras.
6. Relate versão, programa produzido, resultados, erros e lacunas. Se falhar, preserve a mensagem exata e a revisão; altere apenas a parte incompatível. Evite duplicar cenas ao repetir commits; desfaça a última criação se for autorizado.

Exemplo completo e testado com fixture: `../../examples/procedures/ubs-p4b3.ss`. Contém UBS com dois cômodos, mobiliário simples e marcador externo; o domínio pai tem rotação e escala. Testes de SES, projeto e reabertura no checkout completo são executados pelo instalador. Para verificar todos os exemplos, `node tools/test_domain_language_p4b3.mjs` (fixture) e `tools/test_distributed_p4b.mjs` com loader Three.js real e SES vendorizado.

Não tratar mobiliário `solid` como corpo dinâmico; papéis/tags são dados, não regras executáveis. Não confundir o domínio deste documento com o sistema multiescala experimental já existente no Gamebras. Portais, lógica de progressão e sincronização continuam pendentes. Consulte `../project/DISTRIBUTED_WORLDS_HANDOFF.md` para checkpoint e recuperação.

Para sistemas dinâmicos sem gráficos, o fluxo distinto (mesma linguagem SES) é
`system_cli.mjs prepare` → revisão do plano JSON → `system_cli.mjs run`.
Leia `DYNAMIC_SYSTEMS.md` e execute os exemplos em `examples/systems`.

# Player R7 — narração e mídia (primeiro incremento)

Autoria do projeto: Rogério Duarte. Assistência técnica: OpenAI GPT.

Base real esperada: `cb02b0e17af8e180f1d9245291695639c84d5e82`, branch `experiment/distributed-worlds-p4b3`, com R6 consolidado. O instalador também reconhece R4/R5 e aplica os incrementos faltantes. Sem publicação automática.

## Contratos e modularidade

- `media.mjs`: normaliza `{src,alt}` para PNG/JPEG/WebP/GIF/SVG base64 ou `{svg,alt}` para SVG literal; a saída é sempre uma imagem, nunca código inserido na página. SVG XML validado pelo DOMParser quando disponível; perfil restrito, sem recursos externos, scripts, CSS arbitrário ou referências. SMIL limitado a elementos e atributos permitidos. Limite 100000 caracteres por data URI, 65000 caracteres na fonte SVG, 250000 no pacote. GIF/WebP animado depende do decodificador nativo. Não há importação de binários separados dentro do ZIP nesta etapa.
- `narration.mjs`: voz opcional mediante gesto, eventos boundary/charIndex/charLength, transcrição sem destaque quando indisponíveis. Sem temporização inventada. Cancelamento no fim da sessão, troca de página, retorno ao contexto, parada explícita e descarte. A camada sobre a cena não muda o relógio da simulação. A síntese nativa depende do navegador/dispositivo.
- `guidance.mjs` integra os provedores, sem mudanças na física, renderer ou SES. `frame.mjs` conserva o runtime residente. O catálogo mantém 14 experiências; a primeira página de Parábolas apresenta um SVG animado ilustrativo (não gráfico medido). O texto de narração é acessível sem voz.
- O HTML inicial informa R7; build-info contém a revisão. Manual visual e guia para LLM R4 sincronizados para estas capacidades.

## Auditoria GIL e próximos passos

A coleta delta C01 (`rd-universao-delta-c01-20261204T001101195292Z.zip`) contém `source/gil-worktree/integrations/rd-studio-gil-v01/gil/src/{language,model,timeline,spatialseed,audio,player}.mjs`, além de AGENTS.md e testes. O contrato recuperado é `gil-timeline-0.1`, não uma implementação comprovadamente integral do GIL2/GIL3. `audio.mjs` possui AudioAdapter e soundPlan, com osciladores, envelopes e cues temporais. Faltam dependências do domínio/renderizador nesse recorte (ex.: authoring.mjs, render-svg.mjs), e a documentação AGENTS pede não declarar compatibilidade GIL3. O Estúdio contém `web/gil-native.mjs` e documentação M1V, integração parcial que usa compile, Timeline e renderSVG, amostrando o relógio do host. Portanto o GIL não foi incorporado neste patch; não criar interpretador substituto. Recuperar checkout/versão/proveniência completos, testes e licenças antes da integração. Entregar via adaptador opcional com prepare/render/seek/stop/dispose, áudio conectado ao runtime acústico existente. Registrar formatos e capacidades descobertos, sem presumir que GIL2 seja o nome formal do contrato.

Biblioteca canônica e equivalência funcional da Estação permanecem R8; áudio de arquivo/URL e síntese avançada R9; MIDI R10. PixelBras permanece módulo futuro, consumindo recursos por contrato e sem acoplar editor bitmap ao boot do Player. Encadeamento de experiências posterior. Provedores opcionais devem ser substituíveis e descarregáveis, com falhas isoladas e custos medidos.

## Verificação e reversão

`node tools/test_player_media_r7.mjs`, `node tools/test_player_guidance_r6.mjs` e `node tools/test_player_resident_r4.mjs`: aprovados em cópia parcial com DOM/TTS simulados; os 14 pacotes foram verificados quanto ao contrato de guia. Não houve execução de DOMParser real, decodificação visual, áudio real ou SES/WebGL no ambiente de trabalho. Os gates restantes serão executados pelo instalador no Termux. A instalação só se declara aprovada após regenerar e verificar handbook e precache. Backup automático antes de alterações. Reverter somente patch R7 com `git apply -R --check` e `git apply -R` (se hashes ainda forem os do R7); regenerar handbook e precache depois e registrar a reversão. Não fazer reset/merge/push. O estado remoto não foi verificado.

# R9a.1 — diagnóstico do boot PWA

Base: R9a, checkout do usuário `cb02b0e17af8e180f1d9245291695639c84d5e82`, branch `experiment/distributed-worlds-p4b3`. O usuário relatou “Atualização PWA necessária”. No código recuperado, boot.js detecta divergência entre controlador e build publicado; o Player descarta o iframe sem explicar as versões nem preservar auditoria. Não há auditoria de navegador R9a que confirme o controlador efetivo no aparelho.

- Preserva o gate de incompatibilidade; não desativa nem remove Service Worker, caches ou armazenamento.
- Boot transmite código PWA_BUILD_MISMATCH, builds publicado/controlador/ativo/aguardando/instalando e erro reportado. Falhas genéricas transmitem BOOT_FAILED e mensagem original.
- Player apresenta causa e ação de recuperação, link para o Estúdio em outra aba e auditoria baixável antes de iniciar o runtime. Link não atualiza automaticamente; usar Atualizar agora no Estúdio. Porta local inédita é alternativa sem limpar dados.
- Build `20261204-player-r9a1-pwa-diagnostics`; regenerar manual e manifesto PWA após atualização do handoff.
- Teste `node tools/test_player_boot_diagnostics_r9a1.mjs`: executa módulo Player com DOM, mensagens e download simulados, valida origem, erro de build, erro genérico e relatório. Sem Service Worker real, sem teste Android ou publicação.
- Aceitação real: abrir em porta inédita; se houver conflito em origem anterior, visualizar builds e baixar auditoria; atualizar pelo Estúdio e retornar ao Player. Importações mantidas na aba original enquanto a recuperação é aberta. Nenhuma alteração sonora ou física nesta etapa.

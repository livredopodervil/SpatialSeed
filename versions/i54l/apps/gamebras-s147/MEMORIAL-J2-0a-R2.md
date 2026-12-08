# J2.0a-R2 — reprodução esquelética isolada
Base: J2.0a, HEAD e branch do manifesto.

Relato: corpo/texturas/acessórios corretos; Idle com braços elevados e marcha estranha, diferente do laboratório. Causa ainda não comprovada nos GLB reais. A diferença delta vs direct e o crossfade são fatores isolados neste patch.

- Direct para os nove clipes KinemIQ por padrão; UAL2 permanece direct (43 clipes), sem normalização adicional à usada pelo catálogo. Root position permanece excluída. A normalização de marcha KinemIQ é mantida para medir cadência e remover deriva.
- Para o corpo composto, uma ação exclusiva, restauração da pose de repouso e avaliação imediata do mixer na troca/reset, como no laboratório. Transições inicialmente sem crossfade; demais avatares inalterados.
- URL opcional `&avatarTransfer=delta` permite comparar o método anterior com o mesmo playback exclusivo.
- Mantidos corpo, acessórios, 52 clipes, física, controles, escalas e câmera. Sem substituição de texturas.
- Backup separado no Git dir, rollback por hashes. Sem commit/push.
- Testes sintéticos: diferença de pose e exclusividade com Three real no aparelho; sem validação visual local dos GLB.

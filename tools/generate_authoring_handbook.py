#!/usr/bin/env python3
"""Build an allowlisted, reproducible single document and offline example catalog."""
import argparse, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'apps/web/systems'
FILES=['AGENTS.md','docs/authoring/AGENT_AUTHORING.md','docs/authoring/LANGUAGE_SPEC.md','docs/authoring/LANGUAGE_API.json','docs/authoring/DYNAMIC_SYSTEMS.md','docs/authoring/AUTHORING_GUIDE.md','docs/project/MANUAL_PROCEDIMENTOS_P2.md','docs/project/PROCEDURAL_LLM_P3.md','docs/project/DISTRIBUTED_WORLDS.md','docs/project/DISTRIBUTED_WORLDS_HANDOFF.md','docs/project/AGENT_WORKFLOW.md','docs/project/WORKFLOW.md','docs/project/DECISIONS.md']
EXAMPLES=['examples/procedures/consultorio-p4b2.ss','examples/procedures/ubs-p4b3.ss','examples/procedures/bosque-p2.ss','examples/procedures/prado-p3.ss','examples/systems/population.ss','examples/systems/population-scenario.json','examples/systems/queue.ss','examples/systems/diabetes-pbl.ss','examples/systems/diabetes-hypo-context.json','examples/systems/diabetes-hypo-scenario.json','examples/systems/wilson.ss','examples/systems/wilson-scenario.json']
def read(p):return (ROOT/p).read_text(encoding='utf-8')
def block(p):
    s=read(p); ext=Path(p).suffix
    return f'\n\n---\n\n## Fonte: `{p}`\n\n'+(s if ext=='.md' else f'```{ {".json":"json",".ss":"javascript",".js":"javascript"}.get(ext, "text")}\n{s.rstrip()}\n```\n')
def generate():
    doc='''# SpatialSeed — capacidades, autoria e continuidade (P4C experimental)

Documento único gerado de fontes versionadas. Base confirmada no Termux: `1878f40a80b6101bee0f5489fa8ca7a5bb23805d`; projeções dinâmicas P4C candidatas. Build web legado: 20261202-p4b3-authoring-r1. Não declarar validação visual humana sem evidência. As seções históricas conservam contexto: a indicação mais recente de capacidade prevalece sobre descrições anteriores. Não invente comandos. Geometria e sistemas são dois fluxos separados; ainda não há stage integrado, avatar vinculável, portal funcional ou campanha. Entregue arquivos .ss, contexto/roteiro JSON quando necessário, critérios de aceitação e lacunas. Sem publicação automática.\n
## Como usar este documento
- Geometria: console do editor, `program`, `plan status`, `plan commit` explícito.
- Sistemas: botão Sistemas, carregar fonte, preparar/revisar/iniciar, avançar passos/eventos, exportar plano e snapshot. `system.define` não pertence ao console espacial.
- Catálogo: as fontes dos providers registradas abaixo são referência concreta de parâmetros; o catálogo efetivamente autorizado depende da sessão (`runtime query geometry.catalog {}`). Nenhum asset externo é presumido disponível.
- Continuidade: verificar HEAD, branch e estado real; preservar alterações. Não usar nomes de exemplos como IDs persistentes. Não há regra clínica no núcleo.\n'''
    for p in FILES+EXAMPLES:doc+=block(p)
    doc+='\n\n# Apêndice de geometria: implementação dos providers (referência técnica, não permissão)\n'
    for p in [ROOT/'packages/geometry-registry/src/createDefaultGeometryRegistry.js',*sorted((ROOT/'packages/geometry-registry/src/providers').glob('*.js'))]:doc+=block(p.relative_to(ROOT).as_posix())
    example={k:{'source':read(f'examples/systems/{f}.ss'),'scenario':json.loads(read(sc)) if sc else [{'event':'queue.arrive'},{'event':'queue.arrive'},{'steps':3}]} for k,f,sc in [('population','population','examples/systems/population-scenario.json'),('queue','queue',None),('diabetes','diabetes-pbl','examples/systems/diabetes-hypo-scenario.json'),('wilson','wilson','examples/systems/wilson-scenario.json')]}
    example['wilson']['view']={'extent':1.35,'circle':True}
    return {'agent-handbook.md':doc,'examples.json':json.dumps(example,ensure_ascii=False,indent=2)+'\n'}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');a=p.parse_args()
    for name,content in generate().items():
        dest=OUT/name
        if a.check:
            if not dest.exists() or dest.read_text(encoding='utf-8')!=content:raise SystemExit('Desatualizado: '+str(dest))
        else:dest.write_text(content,encoding='utf-8')
        print(name,len(content.encode('utf-8')),'bytes')

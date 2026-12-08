#!/usr/bin/env python3
"""Build an allowlisted, reproducible single document and offline example catalog."""
import argparse, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'apps/web/systems'
FILES=['AGENTS.md','docs/authoring/AGENT_AUTHORING.md','docs/authoring/LANGUAGE_SPEC.md','docs/authoring/LANGUAGE_API.json','docs/authoring/DYNAMIC_SYSTEMS.md','docs/authoring/INTERACTIVE_STAGES.md','docs/authoring/AUTHORING_GUIDE.md','docs/project/MANUAL_PROCEDIMENTOS_P2.md','docs/project/PROCEDURAL_LLM_P3.md','docs/project/DISTRIBUTED_WORLDS.md','docs/project/DISTRIBUTED_WORLDS_HANDOFF.md','docs/project/AGENT_WORKFLOW.md','docs/project/WORKFLOW.md','docs/project/DECISIONS.md']
EXAMPLES=['examples/procedures/consultorio-p4b2.ss','examples/procedures/ubs-p4b3.ss','examples/procedures/bosque-p2.ss','examples/procedures/prado-p3.ss','examples/systems/population.ss','examples/systems/population-scenario.json','examples/systems/queue.ss','examples/systems/diabetes-pbl.ss','examples/systems/diabetes-hypo-context.json','examples/systems/diabetes-hypo-scenario.json','examples/systems/wilson.ss','examples/systems/wilson-scenario.json','examples/stages/wilson-geometry.ss','examples/stages/orbital-geometry.ss','examples/systems/orbital.ss']
def read(p):return (ROOT/p).read_text(encoding='utf-8')
def block(p):
    s=read(p); ext=Path(p).suffix
    return f'\n\n---\n\n## Fonte: `{p}`\n\n'+(s if ext=='.md' else f'```{ {".json":"json",".ss":"javascript",".js":"javascript"}.get(ext, "text")}\n{s.rstrip()}\n```\n')
def generate():
    doc='''# SpatialSeed — capacidades, autoria e continuidade (G2.1c candidato)

Documento único gerado de fontes versionadas. Base publicada P5A confirmada: `b33c6c128cf5efe6bd7f78248a77062b2aacde61`. P5B-1 acrescenta entidades controláveis, entradas tipadas, transformações transitórias, câmera e projeção vetorial. P5B-1 confirmou 51/51 gates no Android; R2 requer nova validação. Build candidato 20261203-p5c2-camera-r1, 0.2.4; corrige a sincronização de alvos após commit. Não declarar validação visual humana sem evidência. As seções históricas conservam contexto: a indicação mais recente de capacidade prevalece sobre descrições anteriores. Não invente comandos. P5A introduz pacote de ambiente interativo com duas fontes SES, spawn e apresentação declarativa; integração experimental, sem persistência dos vínculos no documento, portal ou campanha. Entregue arquivos .ss, contexto/roteiro JSON quando necessário, critérios de aceitação e lacunas. Sem publicação automática.\n
## Como usar este documento
- Geometria: console do editor, `program`, `plan status`, `plan commit` explícito.
- Ambientes interativos P5A/P5B-1: Laboratório → Experimento 3D, pacote .stage.json, preparar, revisar, confirmar e jogar; consulte INTERACTIVE_STAGES.md.
- Sistemas: Laboratório → Sistemas, carregar fonte, preparar/revisar/iniciar, avançar passos/eventos, exportar plano e snapshot. `system.define` não pertence ao console espacial.
- Catálogo: as fontes dos providers registradas abaixo são referência concreta de parâmetros; o catálogo efetivamente autorizado depende da sessão (`runtime query geometry.catalog {}`). Nenhum asset externo é presumido disponível.
- Continuidade: verificar HEAD, branch e estado real; preservar alterações. Não usar nomes de exemplos como IDs persistentes. Não há regra clínica no núcleo.\n'''
    orbital={'version':'spatialseed.stage/1','title':'Corredor orbital · voo direto','entry':[0,1.8,0],'context':{},'geometry':read('examples/stages/orbital-geometry.ss'),'system':read('examples/systems/orbital.ss')}
    orbital_text=json.dumps(orbital,ensure_ascii=False,indent=2)+'\n'
    for p in FILES+EXAMPLES:doc+=block(p)
    doc+='\n\n---\n\n## Fonte gerada: `examples/catalogs/orbital.stage.json`\n\n```json\n'+orbital_text+'```\n'
    doc+='\n\n# Apêndice de geometria: implementação dos providers (referência técnica, não permissão)\n'
    for p in [ROOT/'packages/geometry-registry/src/createDefaultGeometryRegistry.js',*sorted((ROOT/'packages/geometry-registry/src/providers').glob('*.js'))]:doc+=block(p.relative_to(ROOT).as_posix())
    example={k:{'source':read(f'examples/systems/{f}.ss'),'scenario':json.loads(read(sc)) if sc else [{'event':'queue.arrive'},{'event':'queue.arrive'},{'steps':3}]} for k,f,sc in [('population','population','examples/systems/population-scenario.json'),('queue','queue',None),('diabetes','diabetes-pbl','examples/systems/diabetes-hypo-scenario.json'),('wilson','wilson','examples/systems/wilson-scenario.json')]}
    example['wilson']['view']={'extent':1.35,'circle':True}
    stage={'version':'spatialseed.stage/1','title':'Câmara de Wilson · laboratório interativo','geometry':read('examples/stages/wilson-geometry.ss'),'system':read('examples/systems/wilson.ss'),'context':{},'entry':[0,.85,3.1]}
    stage_text=json.dumps(stage,ensure_ascii=False,indent=2)+'\n'
    return {'agent-handbook.md':doc,'examples.json':json.dumps({'wilson':example['wilson']},ensure_ascii=False,indent=2)+'\n','wilson.stage.json':stage_text,'../../../examples/catalogs/systems-optional.json':json.dumps({k:v for k,v in example.items() if k!='wilson'},ensure_ascii=False,indent=2)+'\n','../../../examples/catalogs/orbital.stage.json':orbital_text}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');a=p.parse_args()
    for name,content in generate().items():
        dest=OUT/name
        if a.check:
            if not dest.exists() or dest.read_text(encoding='utf-8')!=content:raise SystemExit('Desatualizado: '+str(dest))
        else:
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_text(content,encoding='utf-8')
        print(name,len(content.encode('utf-8')),'bytes')

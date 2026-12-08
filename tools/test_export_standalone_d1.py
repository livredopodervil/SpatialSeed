#!/usr/bin/env python3
"""D1 regression tests — synthetic tree; do not claim full browser runtime coverage."""
import functools, io, json, pathlib, struct, tarfile, tempfile, threading, unittest, urllib.request, urllib.error, zipfile
import export_standalone_d1 as d

class DistributionTests(unittest.TestCase):
    def fixture(self):
        w,p=d.WEB,d.PLAYER
        other=p+'catalog/game.stage.json'; model=w+'assets/characters/kinemiq-locomotion.glb'
        files={
          p+'index.html':b'<html><head><title>Player</title><link rel="manifest" href="../manifest.webmanifest"><link rel="stylesheet" href="./player.css"></head><body><main id="library"><div class="toolbar"><button id="audit" hidden>Baixar auditoria</button></div><div id="entries"></div><button id="start">\xe2\x96\xb6 Jogar</button><output id="status"></output></main><section id="experience" hidden></section><script type="module" src="./player.mjs"></script></body></html>',
          p+'player.mjs':b'''import './dep.mjs?build=1';\nconst url=new URL('../',location.href);\nconst catalog=fetch(new URL('./catalog.json',import.meta.url));\nfunction sendLaunch(){}\nfunction select(i){} select(0);\nbootTimer=setTimeout(()=>discard('Tempo limite de inicializa\xc3\xa7\xc3\xa3o do runtime.'),90000);\ntimeout=setTimeout(()=>discard('Tempo limite de prepara\xc3\xa7\xc3\xa3o. A sess\xc3\xa3o foi descartada.'),90000);\nsetTimeout(()=>{if(!frame&&!loading)warm();},300);''',
          p+'dep.mjs':b'import {x} from "three";import "three/addons/controls/A.js";export const ok=x;',
          p+'player.css':b'body{background:url(./background.png)}',p+'background.png':b'fixture',
          w+'index.html':b'<html><head><script id="ss-player-route">new URL(\'./player/\',u)</script><script type="importmap">{"imports":{"three":"../../vendor/three.module.js","three/addons/":"../../vendor/addons/"}}</script></head><body><script type="module" src="./boot.js"></script></body></html>',
          w+'boot.js':b'if (runtimeProfile && !navigator.serviceWorker?.controller) { import(`./main.js?build=${key}`); }',
          w+'main.js':b'import "./bootstrap/createWebRuntime.js";',
          w+'bootstrap/createWebRuntime.js':b'const opt=new URL("../assets/characters/kinemiq-locomotion.glb",import.meta.url);import "../../../packages/shared/src/index.js";',
          'packages/shared/src/index.js':b'export const x=1;', 'packages/unneeded/src/index.js':b'export const y=2;',
          'vendor/three.module.js':b'export const x=1;', 'vendor/addons/controls/A.js':b'import {x} from "three";', 'vendor/LICENSE':b'fixture notice',
          d.CAT:d.dump({'version':'spatialseed.player-index/1','entries':[{'path':'./catalog/harpa-geometrica-i51.stage.json','title':'Harpa <X>'},{'path':'./catalog/game.stage.json','title':'Game'}]}),
          d.HARP:d.dump({'context':{'presentation':{'stringInstrument':True}}}),other:d.dump({'context':{'presentation':{'model':'../../assets/characters/kinemiq-locomotion.glb'}}}),
          model:b'glTF'+struct.pack('<4I',2,20+len(b'{"images":[{"uri":"skin.png"}]}'),len(b'{"images":[{"uri":"skin.png"}]}'),0x4E4F534A)+b'{"images":[{"uri":"skin.png"}]}',w+'assets/characters/skin.png':b'texture',w+'pwa/precache-manifest.json':d.dump({'files':['packages/unneeded/src/index.js']}),w+'service-worker.js':b'unused',
          'apps/asset-lab-s116/models/test.glb':b'other asset','apps/other-game/index.html':b'other game',
          w+'config/application.default.json':d.dump({'extensions':['../../../packages/ext/src/main.js']}),'packages/ext/src/main.js':b'export {};',
          w+'config/ui.default.json':b'{}',w+'build-info.json':b'{"build":"fixture"}',w+'style.css':b'',p+'geometric-music.html':b'<html></html>',
          d.SF+'TimGM6mb.sf2':b'fixture sf',d.SF+'COPYRIGHT-DEBIAN.txt':b'notice',d.SF+'LICENSE-GPL-2.txt':b'license',d.SF+'PROVENIENCIA.md':b'provenance'}
        return files,other,model
    def package(self,files,stage,extra=()):
        mem=io.BytesIO()
        with tarfile.open(fileobj=mem,mode='w') as t:
            for n,b in files.items():
                info=tarfile.TarInfo(n);info.size=len(b);t.addfile(info,io.BytesIO(b))
        mem.seek(0);out=pathlib.Path(self.temp.name)/'project.zip';report={'commit':'fixture'}
        with tarfile.open(fileobj=mem) as t:d.export(t,stage,list(extra),out,report)
        return out,report
    def setUp(self):self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
    def test_harp(self):
        files,other,model=self.fixture();out,report=self.package(files,d.HARP)
        with zipfile.ZipFile(out) as z:
            names=set(z.namelist());self.assertIsNone(z.testzip());self.assertNotIn(other,names);self.assertNotIn(model,names);self.assertNotIn('packages/unneeded/src/index.js',names);self.assertNotIn('apps/other-game/index.html',names);self.assertNotIn(d.WEB+'pwa/precache-manifest.json',names);self.assertIn(d.SF+'TimGM6mb.sf2',names);self.assertIn('vendor/LICENSE',names);self.assertIn('vendor/addons/controls/A.js',names);self.assertIn('packages/ext/src/main.js',names);self.assertIn(d.PLAYER+'background.png',names);self.assertIn(b'../index.html',z.read(d.PLAYER+'player.mjs'));self.assertNotIn(b'if(!frame&&!loading)warm()',z.read(d.PLAYER+'player.mjs'));self.assertIn(b'Harpa &lt;X&gt;',z.read('index.html'));self.assertEqual(len(json.loads(z.read(d.CAT))['entries']),1)
        self.assertEqual(report['status'],'CANDIDATE_ONLY');self.assertEqual(report['missing'],[])
    def test_game_keeps_character(self):
        files,other,model=self.fixture();out,_=self.package(files,other)
        with zipfile.ZipFile(out) as z:self.assertIn(model,z.namelist());self.assertIn(d.WEB+'assets/characters/skin.png',z.namelist());self.assertNotIn(d.HARP,z.namelist());self.assertNotIn(d.SF+'TimGM6mb.sf2',z.namelist())
    def test_missing_blocks(self):
        files,_,_=self.fixture();del files['packages/shared/src/index.js']
        with self.assertRaisesRegex(ValueError,'Dependências obrigatórias'):self.package(files,d.HARP)
        self.assertFalse((pathlib.Path(self.temp.name)/'project.zip').exists())
    def test_explicit_dependency(self):
        files,_,_=self.fixture();out,_=self.package(files,d.HARP,['packages/unneeded/src/index.js'])
        with zipfile.ZipFile(out) as z:self.assertIn('packages/unneeded/src/index.js',z.namelist())
    def test_unsafe_path(self):
        for p in ('../bad','/bad','.git/config','a/../b','a/.env','x.pem'):
            with self.assertRaises(ValueError):d.canonical(p)
    def test_server(self):
        root=pathlib.Path(self.temp.name);(root/'project').mkdir();(root/'project/index.html').write_text('ok');trace=root/'trace.jsonl'
        with d.http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(d.Strict,directory=str(root),trace=trace)) as srv:
            th=threading.Thread(target=srv.serve_forever,daemon=True);th.start();base=f'http://127.0.0.1:{srv.server_port}'
            try:
                with urllib.request.urlopen(base+'/project/index.html?build=1',timeout=3) as resp:self.assertEqual(resp.read(),b'ok')
                with self.assertRaises(urllib.error.HTTPError) as ctx:urllib.request.urlopen(base+'/project/',timeout=3)
                self.assertEqual(ctx.exception.code,403)
            finally:srv.shutdown();th.join()
        self.assertEqual([json.loads(s)['status'] for s in trace.read_text().splitlines()],[200,403]);self.assertIn('src="./project/index.html"',d.embed('A'))
if __name__=='__main__':unittest.main(verbosity=2)

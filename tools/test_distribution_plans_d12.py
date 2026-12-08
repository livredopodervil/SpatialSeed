import io,json,pathlib,tarfile,tempfile,unittest,base64,hashlib
import build_distribution_plans_d12 as b
import test_export_standalone_d1 as t
import export_standalone_d1 as d
class Plans(unittest.TestCase):
    def test_plan_roundtrip(self):
        files,other,model=t.DistributionTests().fixture(); stream=io.BytesIO()
        files[d.PLAYER+'index.html']+=b'<!-- D1.2:BEGIN --><button>Exportar</button><!-- D1.2:END -->'
        files[d.PLAYER+'player.mjs']+=b'\n// D1.2:BEGIN\nimport("./distribution-export.mjs");\n// D1.2:END\n'
        with tarfile.open(fileobj=stream,mode='w') as tar:
            for p,data in files.items():
                m=tarfile.TarInfo(p);m.size=len(data);tar.addfile(m,io.BytesIO(data))
        stream.seek(0)
        with tempfile.TemporaryDirectory() as tmp,tarfile.open(fileobj=stream) as tar:
            root=pathlib.Path(tmp);out=root/'plans';out.mkdir();idx=b.build(tar,out,'fixture',root)
            self.assertEqual(len(idx['entries']),2)
            p=json.loads((out/idx['entries']['./catalog/harpa-geometrica-i51.stage.json']['plan']).read_bytes());self.assertEqual(p['source_sha256'],d.digest(files[d.HARP]));self.assertFalse(p['single_html'])
            reconstructed={f['path']:base64.b64decode(f['inline']) if 'inline' in f else files[f['path']] for f in p['files']}
            self.assertNotIn(model,reconstructed);self.assertNotIn(other,reconstructed);self.assertEqual(len(json.loads(reconstructed[d.CAT])['entries']),1)
            for f in p['files']:self.assertEqual(d.digest(reconstructed[f['path']]),f['sha256'])
            self.assertTrue(any(f['path']=='index.html' and 'inline' in f for f in p['files']));self.assertNotIn(b'D1.2:BEGIN',reconstructed[d.PLAYER+'player.mjs']);self.assertNotIn(b'D1.2:BEGIN',reconstructed[d.PLAYER+'index.html'])
            g=json.loads((out/idx['entries']['./catalog/game.stage.json']['plan']).read_bytes());self.assertIn(model,{f['path'] for f in g['files']})
    def test_missing_plan_blocks(self):
        files,_,_=t.DistributionTests().fixture();del files['packages/shared/src/index.js'];stream=io.BytesIO()
        with tarfile.open(fileobj=stream,mode='w') as tar:
            for p,data in files.items():
                m=tarfile.TarInfo(p);m.size=len(data);tar.addfile(m,io.BytesIO(data))
        stream.seek(0)
        with tempfile.TemporaryDirectory() as tmp,tarfile.open(fileobj=stream) as tar:
            root=pathlib.Path(tmp);out=root/'plans';out.mkdir();idx=b.build(tar,out,'fixture',root);self.assertTrue(all(x['status']=='BLOCKED' for x in idx['entries'].values()))
if __name__=='__main__':unittest.main(verbosity=2)

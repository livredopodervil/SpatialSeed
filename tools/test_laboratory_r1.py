#!/usr/bin/env python3
import json, re, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(p):return (ROOT/p).read_text(encoding='utf-8')
def data(p):return json.loads(read(p))
class Laboratory(unittest.TestCase):
 def test_menu(self):
  toolbar=data('apps/web/config/ui.default.json')['toolbar']
  html=read('apps/web/index.html'); lab=next(m for m in toolbar['menus'] if m['id']=='laboratory')
  ids=['stage-open','systems-lab-open','experiment-lab','historical-experiments','procedure-editor','procedure-library-open','procedure-library-save','console','laboratory-script']
  for i in ids:
   self.assertIn(i,lab['items']);self.assertEqual(sum(m['items'].count(i) for m in toolbar['menus']),1);self.assertEqual(html.count('id="'+i+'"'),1)
  self.assertIn('reference-grid',toolbar['primary'])
 def test_grid_contract(self):
  s=read('packages/renderer-three/src/ThreeRegionRenderer.js')
  for token in ['#referenceGridRequested = false','grid.visible = false','this.#runtimePresentationMode === "authoring"','this.#runtimePresentationMode = next;\n    this.#syncReferenceGrid();','this.invalidateRender("reference-grid")']: self.assertIn(token,s)
  self.assertIn('setReferenceGridVisible',read('apps/web/bootstrap/bindWebInterface.js'))
 def test_optional(self):
  self.assertEqual(list(data('apps/web/systems/examples.json')),['wilson'])
  self.assertEqual(set(data('examples/catalogs/systems-optional.json')),{'population','queue','diabetes'})
  self.assertEqual(len(data('examples/catalogs/experiments-starter.json')),3)
  self.assertEqual(data('examples/catalogs/orbital.stage.json')['version'],'spatialseed.stage/1')
  self.assertFalse((ROOT/'apps/web/systems/orbital.stage.json').exists())
  self.assertNotIn('starterExperimentModule',read('apps/web/bootstrap/createWebRuntime.js'))
  self.assertIn('experimentRegistry.registerCatalog(definitions)',read('apps/web/bootstrap/bindWebInterface.js'))
 def test_precache(self):
  manifest=data('apps/web/pwa/precache-manifest.json')
  self.assertEqual(manifest['build'],data('apps/web/build-info.json')['build'],'Manifesto desatualizado')
  files=manifest['files'];self.assertIn('apps/web/systems/wilson.stage.json',files)
  self.assertFalse(any(p.startswith(('examples/catalogs/','packages/experiment-plugin/')) or p.endswith('/orbital.stage.json') for p in files))
if __name__=='__main__':unittest.main(verbosity=2)

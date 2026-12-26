from pathlib import Path
import base64,json,re
assets={p.stem:'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in Path('assets').glob('*.png')}
assert len(assets)==13
news=json.loads(Path('news.json').read_text())
html=Path('page.html').read_text().replace('/*css*/',Path('style.css').read_text()).replace('/*js*/','const assets='+json.dumps(assets)+',news='+json.dumps(news)+';\n'+Path('data.js').read_text()+'\n'+Path('video-data.js').read_text()+'\n'+Path('app.js').read_text()+'\n'+Path('video-ui.js').read_text()+'\n'+Path('fidelity.js').read_text())
Path('index.html').write_text(html)

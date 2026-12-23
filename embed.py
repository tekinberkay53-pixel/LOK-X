from pathlib import Path
import json
def read(f):return Path(f).read_text('utf8')
page=read('index.html').replace('<!--LOGO-->',read('LOKIX.svg')).replace('/*LIB*/',read('repack.js'))
Path('LOKIX.html').write_bytes(page.encode())
Path('page.h').write_bytes(('static const char page[]='+json.dumps(page,ensure_ascii=False)+';\n').encode())


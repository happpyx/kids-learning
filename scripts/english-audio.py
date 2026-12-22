import subprocess,concurrent.futures,json
from pathlib import Path
from urllib.parse import urlencode
data=json.loads(subprocess.check_output(['node','-p',"JSON.stringify({...require('./docs/english').library,practice:require('./docs/english').practice})"]))
files={}
for course in data.values():
 for topic in course:
  for item in topic['words']+topic['lines']:
   name=item['sound']
   text=item.get('en') or item['word']
   assert files.setdefault(name,text)==text
# Only the original English examples are sent to TTS. No recordings or profile data.
examples=json.loads(subprocess.check_output(['node','-p',"""JSON.stringify(['grade3','grade5'].flatMap(p=>['上册','下册'].flatMap(t=>require('./miniprogram/utils/companion').list(p,'books',t,'英语').map(q=>[q.clip,q.example]))))"""]))
import re
for clip,line in examples:
 phrases=re.findall(r"[A-Za-z][A-Za-z ,’'-]*[.!?]",line)
 assert phrases,clip
 files['lesson-'+clip]=' '.join(phrases).replace('’',"'")
def fetch(name):
 path=Path('docs/speech')/(name+'.mp3')
 if path.exists():return
 url='https://translate.google.com/translate_tts?'+urlencode(dict(ie='UTF-8',q=files[name],tl='en',client='tw-ob'))
 data=subprocess.check_output(['curl','--retry','2','-fsSL','--max-time','15',url])
 assert len(data)>1000,name
 path.write_bytes(data)
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(fetch,files))
print(len(files))

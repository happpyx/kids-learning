"""Build narrated classroom shorts from our own teaching notes. Requires Pillow, ffmpeg and Noto CJK."""
import json,sys,subprocess,concurrent.futures,os,re,tempfile
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
from urllib.parse import urlencode
from hashlib import sha256
cache=Path(os.environ.get('LESSON_CACHE','/tmp/lesson-speech'))
cache.mkdir(exist_ok=True)
def font(sz,bold=False):
 return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-'+('Bold' if bold else 'Regular')+'.ttc',sz,index=2)
def run(cmd):
 return subprocess.check_output(cmd,stderr=subprocess.PIPE)
def voice(line,lang):
 f=cache/(sha256((line+lang).encode()).hexdigest()+'.mp3')
 if not f.exists():
  url='https://translate.google.com/translate_tts?'+urlencode(dict(ie='UTF-8',q=line,tl=lang,client='tw-ob'))
  audio=run(['curl','--retry','2','-fsSL','--max-time','20',url])
  if len(audio)<1200:raise ValueError(line)
  f.write_bytes(audio)
 dur=float(run(['ffprobe','-v','error','-of','csv=p=0','-show_entries','format=duration',str(f)]))
 return f,dur
def wrap(text,face,width):
 rows=['']
 for ch in re.findall(r"[a-zA-Z’']+|[0-9.]+|.",text):
  if face.getlength(rows[-1]+ch)>width and ch not in '，。？！、”」':rows.append('')
  rows[-1]+=ch
 return rows
def build(q):
 dest=Path('docs/clips')/(q['clip']+'.mp4')
 if dest.exists():return
 with tempfile.TemporaryDirectory() as tmp:
  path=Path(tmp)
  parts=[]
  for i,(label,body) in enumerate(zip(['抓住重点','想一想','试着说说'],[q['guide'],q['example'],q['task']])):
   en=q['subject']=='英语' and i==1 and body.isascii()
   audio,d=voice(body,'en' if en else 'zh-CN')
   dur=max(d+1.1,4)
   im=Image.new('RGB',(864,486),'#fcf6e9');draw=ImageDraw.Draw(im)
   color=['#165d55','#964628','#505386'][i]
   draw.rectangle((0,0,864,96),fill=color)
   title=q['topic']
   sz=34
   while font(sz,True).getlength(title)>774:sz-=1
   draw.text((38,46),title,font=font(sz,True),fill='white',anchor='lm')
   draw.text((42,141),'0'+str(i+1)+'   '+label,font=font(26,True),fill=color,anchor='lm')
   draw.text((818,141),('三' if q['profile']=='grade3' else '五')+'年级   '+q['subject']+' · '+q['term'],font=font(23),fill=color,anchor='rm')
   sz=38
   while True:
    face=font(sz)
    lines=wrap(body,face,760)
    if len(lines)*sz*1.44<254:break
    sz-=1
   for k,line in enumerate(lines):draw.text((42,193+sz*1.44*k),line,font=face,fill='#1d3837',anchor='lt')
   for k in range(3):draw.rounded_rectangle((40+264*k,452,286+264*k,460),4,fill=color if k<=i else '#e1dbcd')
   im.save(path/'slide.png')
   seg=path/f'{i}.mp4'
   run(['ffmpeg','-loglevel','error','-y','-loop','1','-framerate','5','-i',str(path/'slide.png'),'-i',str(audio),'-af','adelay=240:all=1,apad','-t',str(dur),'-c:v','libx264','-threads','1','-preset','veryfast','-tune','stillimage','-pix_fmt','yuv420p','-crf','24','-c:a','aac','-ar','24000','-b:a','40k',str(seg)])
   parts.append("file '"+str(seg)+"'")
  (path/'list').write_text('\n'.join(parts))
  run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(path/'list'),'-c','copy','-movflags','+faststart',str(path/'final.mp4')])
  dest.write_bytes((path/'final.mp4').read_bytes())
def work(q):
 try:build(q)
 except Exception as e:print(q['clip'],str(e)[0:130],flush=True);return 1
 return 0
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(4) as pool:sys.exit(int(any(list(pool.map(work,json.load(sys.stdin))))))

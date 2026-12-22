"""Cache only fixed curriculum words. Never send learners' text."""
import concurrent.futures, json, pathlib, subprocess, urllib.parse
words = json.loads(subprocess.check_output(['node','-p',"JSON.stringify(require('./docs/han-data').wordbook)"]))
def cache(word):
    path = pathlib.Path('docs/speech/han-'+words[word][1]+'.mp3')
    if path.exists():
        return
    query = urllib.parse.urlencode(dict(q=word,tl='zh-CN',client='tw-ob',ie='UTF-8'))
    data = subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','15','https://translate.google.com/translate_tts?'+query])
    if len(data)<1000 or data[:1] not in (b'I',b'\xff'):
        raise ValueError(word)
    path.write_bytes(data)
with concurrent.futures.ThreadPoolExecutor(5) as pool:
    list(pool.map(cache,words))

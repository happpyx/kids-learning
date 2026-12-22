"""Generate missing narration for the preschool activities from public prompts."""
import concurrent.futures
import json
import pathlib
import subprocess
import urllib.parse

export = """JSON.stringify(require('./docs/pathways').bank('preschool','story')
            .map(x=>x.stem.split(' · ')[1]))"""
questions = json.loads(subprocess.check_output(['node', '-p', export]))
items = {f'story{i}': text for i, text in enumerate(questions)}
items.update({'sum': '数一数，图中一共有几个水果？', 'next': '找找规律，图形火车的下一节是什么？'})
items.update({f'away{i}': f'数数小鸟，飞走{i}只，还剩几只？' for i in range(1, 6)})


def generate(key):
    target = pathlib.Path(f'docs/speech/kid-{key}.mp3')
    if target.exists():
        return
    query = urllib.parse.urlencode(dict(ie='UTF-8', q=items[key], tl='zh-CN', client='tw-ob'))
    data = subprocess.check_output([
        'curl', '-fsSL', '--retry', '2', '--max-time', '15',
        'https://translate.google.com/translate_tts?' + query,
    ])
    if len(data) < 1000 or data.startswith(b'<'):
        raise ValueError(key)
    target.write_bytes(data)


with concurrent.futures.ThreadPoolExecutor(4) as pool:
    list(pool.map(generate, items))

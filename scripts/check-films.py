from pathlib import Path
import json, subprocess, concurrent.futures
def inspect(q):
 path=Path("docs/clips")/(q["clip"]+".mp4")
 data=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-of","json",path]))
 streams={s['codec_name']:float(s['duration']) for s in data['streams']}
 assert streams['h264']>6 and abs(streams['aac']-streams['h264'])<1,(path,streams)
 return streams['h264']
rows=json.loads(subprocess.check_output(["node","scripts/lesson-list.mjs"]))
assert len({r["clip"] for r in rows})==len(rows)
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 durations=list(pool.map(inspect,rows))
 print(len(rows),round(sum(durations)/60,1),min(durations),max(durations))

"""Read slide boundaries from the original three-section videos. Run from repository root."""
import json,subprocess,concurrent.futures,pathlib
def timing(clip):
 data=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-select_streams','v:0','-show_entries','format=duration:packet=pts_time,flags','-of','json',str(clip)]))
 keys=[round(float(p['pts_time']),2) for p in data['packets'] if 'K' in p['flags']]
 if len(keys)!=3:raise ValueError((clip,keys))
 return clip.stem,[0,*keys[1:],round(float(data['format']['duration']),2)]
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 times=dict(pool.map(timing,sorted(pathlib.Path('docs/clips').glob('*.mp4'))))
pathlib.Path('docs/times.js').write_text('const LessonTimes='+json.dumps(times,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=LessonTimes;\n')

from synth import *
for file in sorted(Path('content/worlds').glob('*/world.json')):
 w=read(file);m=w['music'];mood=m['mood_prompt']
 music(m['track'],mood,'world')
 music(w['ambient']['track'],mood,'ambient',True)
 levels=list((file.parent/'levels').glob('*.json'))+[f for f in Path('content/_fixtures').rglob('*.json') if read(f)['world']==w['id']]
 for f in levels:
  num=read(f)['id'].split('-')[-1]
  music(m['per_level_tracks'].replace('<NN>',num),mood,num)
for key,t in read('content/music/special_tracks.json').items():music(t['track'],t['mood_prompt'],key)

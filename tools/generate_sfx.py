from synth import *
events="""walk breath spawn turn wait whee fall land danger home lost bumble_walk bumble_press bumble_home hop squeak chomp moth_free flutter moth_land tap possess idle wake stomp patrol spot plank spring fan rope lantern_weight glow_mushroom gate plate bellows tube jar seesaw pick drop tick play reset win star fail click pulley creak"""
pitch=[145,160,511,720,330,490,488,171,420,740,420,86,118,180,302,1320,260,1140,940,1380,840,185,532,83,70,114,156,188,234,265,153,410,877,123,200,125,696,1520,174,840,540,705,588,850,740,1140,399,672,242,131]
bank={}
for j,key in enumerate(events.split()):
 files=[]
 for i in range(3 if j<27 else 1):
  file='assets/sounds/'+key+str(i)+'.ogg';files.append(file)
  if Path(file).exists():continue
  rng=np.random.default_rng(seed(file));f=pitch[j]*(1+i*.047)
  d=.13 if key in ['walk','tick','click','land','pick','stomp','bumble_walk'] else .5
  shift=f*(-.76 if key in ['lost','fail','reset','danger','fall','wait'] else 1.1 if key in ['whee','spring','possess','turn','tube'] else .26)
  w=tone(f,d,shift)
  if key in ['fan','breath','bellows','flutter','patrol','possess','creak','rope','wake','gate','seesaw','walk','stomp']:
   w=w*.14+np.convolve(rng.normal(size=len(w)),np.ones(19)/26,'same')*np.sin(np.linspace(0,np.pi,len(w)))**2
  if key in ['home','win','jar','moth_free','star','bumble_home','spawn','danger']:
   w=np.concatenate([tone(f*ratio,.205) for ratio in [1,1.25,1.5]])
  render(file,w)
 bank[key]=dict(files=files,volume=.13 if key in ['walk','breath','flutter','fan'] else .44,pitch=[.956,1.046])
out=Path('content/audio/sfx.json');out.parent.mkdir(exist_ok=True)
if not out.exists():out.write_text(json.dumps(bank,indent=2)+'\n')

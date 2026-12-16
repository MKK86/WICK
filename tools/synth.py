"""Small deterministic instrument bank. Existing masters always win."""
from pathlib import Path
import numpy as np
import hashlib, json,subprocess
R=22050
def read(p):return json.loads(Path(p).read_text())
def seed(k):return int.from_bytes(hashlib.sha256(k.encode()).digest()[:4],'big')
def render(file,w):
 path=Path(file)
 if path.exists():return
 path.parent.mkdir(parents=True,exist_ok=True)
 raw=(w/max(.001,np.max(np.abs(w)))*.74).astype('<f4')
 subprocess.run(['ffmpeg','-v','error','-n','-f','f32le','-ar',str(R),'-ac','1','-i','-','-bitexact','-c:a','libvorbis','-q:a','2',str(path)],input=raw.tobytes(),check=True)
def tone(f,secs,shift=0,soft=1):
 t=np.arange(int(secs*R))/R
 a=2*np.pi*t*(f+shift*t/secs/2)
 return (np.sin(a)+.21*np.sin(a*2)+.10*np.sin(3*a))*np.minimum(1,t*70/soft)*np.exp(-5*t/secs)*np.minimum(1,(secs-t)*40)
def music(file,mood,variation,ambient=False):
 if Path(file).exists():return
 key=seed(mood);rng=np.random.default_rng(seed(mood+str(variation)))
 base=196*2**((key%9)/12);step=round(R*(.47+(key%18)*.01));w=np.zeros(step*128)
 scale=[0,3,5,7,10,12,15,19] if key%2 else [0,2,4,7,9,12,14,19]
 def add(i,tone):w[(np.arange(len(tone))+i*step)%len(w)]+=tone
 if ambient:
  noise=rng.normal(size=len(w))
  w+=np.convolve(noise,np.ones(74)/125,'same')
  for i in range(0,128,5):add(i,.19*tone(base*(rng.integers(3,10)),.14,rng.integers(-160,200)))
 else:
  motif=rng.integers(0,6,16)
  for i in range(128):
   chord=[0,2,1,3][i//8%4]
   if i%8==0:add(i,.56*tone(base/2*2**(scale[chord]/12),6,0,45))
   if i%4!=3:
    f=base*2**(scale[(motif[i%16]+chord)%8]/12)
    add(i,tone(f,1.3+key%5*.28,0,1+key%4)+.19*tone(f*2.01,1.3+key%5*.28))
 render(file,w)

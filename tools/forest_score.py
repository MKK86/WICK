"""Re-score the concept video's five-beat theme without its Foley.
Manual only. python tools/forest_score.py <new-output.ogg> (numpy, scipy, ffmpeg).
"""
import sys
import subprocess
import numpy as np
from scipy.signal import fftconvolve

RATE = 44100
BEAT = 0.75
N = RATE * 90
mix = np.zeros((N, 2), dtype=np.float32)


def note(start, pitch, strength, pan, kind):
    duration, attack, decay, partials = {
        "pad": (10, .8, 4, [(1, 1), (1.501, .85), (2, .8), (3.004, .62), (.5, .42)]),
        "box": (3.6, .012, 6, [(1, 1), (2.01, .16), (3.98, .055), (5.36, .035)]),
        "harp": (2.2, .007, 6, [(1, 1), (2, .38), (3, .15), (4, .08)]),
        "glass": (4, .035, 5, [(1, 1), (2.006, .14), (3.1, .08)])
    }[kind]
    t = np.arange(int(RATE * duration)) / RATE
    env = (1 - np.exp(-t/attack))*np.minimum(1, (duration-t)*2)
    for channel, side in enumerate((-1, 1)):
        phase = 2*np.pi*pitch*t
        if kind == "pad":
            phase = phase*(1+side*.00083) + .11*np.sin(t*3+channel)
        wave = sum(a*np.sin(f*phase)*np.exp(-t*decay*(1+i*.36)/duration)
                   for i, (f,a) in enumerate(partials))
        samples = strength * (1+side*pan)**.5 * wave*env
        pos = round(start*RATE) % N
        k = min(N-pos,len(t))
        mix[pos:pos+k,channel] += samples[:k]
        mix[:len(t)-k,channel] += samples[k:]


# Original D, Bb, F, C, D, Bb, G, D bass and the five-note music box ostinato.
roots = [146.83,116.54,174.61,130.81,146.83,116.54,98,146.83]
for bar, f in enumerate(roots * 3):
    start = bar*5*BEAT
    section = bar//8
    note(start, f, .071, 0, "pad")
    third = 2**((3 if bar % 8 in [0,4,6,7] else 4)/12)
    note(start+.17, f*third, [.008,.017,.013][section], .14, "pad")
    for j,k in enumerate([4,6,8,6,3]):
        when = start+j*BEAT
        note(when, f*k, [.055,.041,.046,.039,.037][j], .21*np.sin(bar+j), "box")
        if j in (0,3) or section == 1 and j==1:
            note(when+.37, f*[2,third*2,3,3,4][j], .026,-.32,"harp")
    if section and bar%8 != 7:
        note(start+1.5, f*third*4,.014,.43,"glass")
    if section == 1:
        note(start+2.64, f*4, .017,-.42,"glass")

# Circular room tail, including the reverb of the last phrase at sample zero.
for c in range(2):
    t = np.arange(RATE*3)/RATE
    ir = np.random.default_rng(108+c).normal(size=len(t))*np.exp(-2.6*t)
    ir[:1900]=0
    ir *= .23/np.linalg.norm(ir)
    wet = fftconvolve(mix[:,c],ir)
    mix[:,c] += wet[:N]
    mix[:len(wet)-N,c] += wet[N:]

mix *= 10**(-23/20) / np.mean(mix**2)**.5
subprocess.run(["ffmpeg","-v","error","-n","-f","f32le","-ar",str(RATE),
                "-ac","2","-i","-","-bitexact","-c:a","libvorbis","-q:a","3",sys.argv[1]],
               input=mix.astype("<f4").tobytes(),check=True)

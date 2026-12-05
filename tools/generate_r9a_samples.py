#!/usr/bin/env python3
"""Original deterministic procedural game Foley; no third-party recordings."""
import math, random, struct, wave, argparse
from pathlib import Path
RATE=24000
def samples(kind):
    rng=random.Random(493 if kind=='swing' else 494);low=0;data=[]
    duration=.23 if kind=='swing' else .26
    for i in range(round(RATE*duration)):
        t=i/RATE;u=t/duration;n=rng.uniform(-1,1);low+=.13*(n-low);high=n-low
        if kind=='swing':
            envelope=math.sin(math.pi*u)**2
            value=envelope*(.55*low+.22*high+.12*math.sin(2*math.pi*(520*t-750*t*t)))
        else:
            envelope=min(1,t/.002)*math.exp(-23*t)
            value=envelope*(.52*math.sin(2*math.pi*(92*t-95*t*t))+.26*low+.18*high*math.exp(-65*t)+.11*math.sin(2*math.pi*185*t))
        data.append(value*min(1,(duration-t)/.012))
    peak=max(map(abs,data));return b''.join(struct.pack('<h',round(x/peak*26000)) for x in data)
def main():
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,default=Path(__file__).resolve().parents[1]/'apps/web/assets/audio');a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
    for name in ('swing','impact'):
        with wave.open(str(a.output/f'r9a-{name}.wav'),'wb') as f:f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes(samples(name))
if __name__=='__main__':main()

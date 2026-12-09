#!/usr/bin/env python3
"""One-determination calibration sensitivity check, not an OxCal site model.

Get the public IntCal20 curve from https://www.intcal.org/curves/intcal20.14c .
Run: python3 jericho-intcal20-check.py intcal20.14c
Input: the published weighted grain mean ±1 SD, Bruins & van der Plicht (1995).
The two ranges in the output are the 68.3% and 95.4% highest-density sets.
"""
import csv,math,bisect,sys
curve=[tuple(map(float,row[:3])) for row in csv.reader(open(sys.argv[1])) if row and not row[0].startswith('#')]
curve.sort()
yrs=[v[0] for v in curve]
assert all(a<b for a,b in zip(yrs,yrs[1:]))
def interp(cal_bp):
 j=bisect.bisect_left(yrs,cal_bp)
 x0,d0,s0=curve[j-1]; x1,d1,s1=curve[j]; f=(cal_bp-x0)/(x1-x0)
 return (d0+f*(d1-d0),s0+f*(s1-s0))
def experiment(delta,lo=900,hi=2200):
 values=[]
 for bce in range(hi,lo-1,-1):
  a,curve_sd=interp(1949+bce)
  sd=math.hypot(7,curve_sd)
  w=math.exp(-.5*((3306-a-delta)/sd)**2)/sd
  values.append((bce,w))
 mass=math.fsum(w for b,w in values)
 def hpd(q):
  ordered=sorted(values,key=lambda z:z[1],reverse=True)
  covered=0;keep=set()
  for b,w in ordered:
   covered+=w/mass;keep.add(b)
   if covered>=q:break
  ranges=[]
  for b in sorted(keep,reverse=True):
   if ranges and ranges[-1][1]==b+1:ranges[-1][1]=b
   else:ranges.append([b,b])
  return ranges
 return [hpd(.683),hpd(.954), max(values,key=lambda z:z[1])[0]]
for delta in [-12,0,12]:
 x=experiment(delta);assert x==experiment(delta,1200,2000)
 print(f'curve shift {delta:+} radiocarbon years; 68.3%,95.4%,mode: {x}')

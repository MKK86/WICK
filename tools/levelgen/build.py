import sys
sys.argv = [sys.argv[0]] + sys.argv[1:]
import w1
for n in (sys.argv[2:] or w1.L):
    print(w1.L[int(n)]())

import sys
from collections import Counter

def main():
    lines = sys.stdin.read().splitlines()
    if len(lines) < 2:
        return
    s = lines[0]
    t = lines[1]
    if Counter(s) == Counter(t):
        print("YES")
    else:
        print("NO")

if __name__ == "__main__":
    main()
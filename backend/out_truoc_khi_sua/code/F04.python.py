import sys

def main():
    line = sys.stdin.readline()
    s = line.strip()
    reversed_s = s[::-1]
    print(reversed_s)

if __name__ == '__main__':
    main()
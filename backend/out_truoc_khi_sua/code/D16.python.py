import sys

def main():
    input_data = sys.stdin.read().strip()
    if not input_data:
        return
    n = int(input_data)
    if n == 0:
        print(0)
        return
    if n == 1:
        print(1)
        return
    a = 0
    b = 1
    for _ in range(2, n + 1):
        c = a + b
        a = b
        b = c
    print(b)

if __name__ == '__main__':
    main()
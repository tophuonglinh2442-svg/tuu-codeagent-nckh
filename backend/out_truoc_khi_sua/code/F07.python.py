import sys

def fibonacci(n):
    if n == 0:
        return 0
    if n == 1:
        return 1
    return fibonacci(n - 1) + fibonacci(n - 2)

def main():
    input_data = sys.stdin.read().strip()
    if not input_data:
        return
    n = int(input_data)
    result = fibonacci(n)
    print(result)

if __name__ == '__main__':
    main()
import sys

def is_power_of_two(n: int) -> bool:
    if n == 1:
        return True
    if n <= 0 or n % 2 != 0:
        return False
    return is_power_of_two(n // 2)

def main():
    input_data = sys.stdin.read().strip()
    if not input_data:
        return
    n = int(input_data)
    result = is_power_of_two(n)
    if result:
        print("YES")
    else:
        print("NO")

if __name__ == "__main__":
    main()
import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    arr = [int(x) for x in input_data[1:]]
    max_so_far = arr[0]
    current_max = arr[0]
    for i in range(1, n):
        current_max = max(arr[i], current_max + arr[i])
        max_so_far = max(max_so_far, current_max)
    print(max_so_far)

if __name__ == '__main__':
    main()
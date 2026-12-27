import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    N = int(input_data[0])
    arr = [int(x) for x in input_data[1:]]
    dp = [1] * N
    for i in range(1, N):
        for j in range(i):
            if arr[i] > arr[j]:
                dp[i] = max(dp[i], dp[j] + 1)
    result = max(dp)
    print(result)

if __name__ == '__main__':
    main()
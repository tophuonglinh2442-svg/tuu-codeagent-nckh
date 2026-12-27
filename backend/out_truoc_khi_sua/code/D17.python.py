import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    cost = [int(x) for x in input_data[1:]]
    if n == 0:
        print(0)
        return
    if n == 1:
        print(cost[0])
        return
    dp = [0] * n
    dp[0] = cost[0]
    dp[1] = cost[1]
    for i in range(2, n):
        dp[i] = cost[i] + min(dp[i - 1], dp[i - 2])
    result = min(dp[n - 1], dp[n - 2])
    print(result)

if __name__ == '__main__':
    solve()
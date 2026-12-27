import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    N = int(input_data[0])
    P = [int(x) for x in input_data[1:]]
    
    dp = [[0] * (N + 1) for _ in range(N + 1)]
    
    for length in range(2, N + 1):
        for i in range(1, N - length + 2):
            j = i + length - 1
            dp[i][j] = float('inf')
            for k in range(i, j):
                cost = dp[i][k] + dp[k + 1][j] + P[i - 1] * P[k] * P[j]
                if cost < dp[i][j]:
                    dp[i][j] = cost
                    
    print(dp[1][N])

if __name__ == '__main__':
    solve()
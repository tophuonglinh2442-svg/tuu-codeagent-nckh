import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    M = int(input_data[0])
    N = int(input_data[1])
    matrix = []
    idx = 2
    for i in range(M):
        row = []
        for j in range(N):
            row.append(int(input_data[idx]))
            idx += 1
        matrix.append(row)
    
    dp = [[0] * N for _ in range(M)]
    dp[0][0] = matrix[0][0]
    
    for j in range(1, N):
        dp[0][j] = dp[0][j-1] + matrix[0][j]
        
    for i in range(1, M):
        dp[i][0] = dp[i-1][0] + matrix[i][0]
        
    for i in range(1, M):
        for j in range(1, N):
            dp[i][j] = min(dp[i-1][j], dp[i][j-1]) + matrix[i][j]
            
    print(dp[M-1][N-1])

if __name__ == '__main__':
    solve()
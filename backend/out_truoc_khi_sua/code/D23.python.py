import sys

def solve():
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    A = lines[0]
    B = lines[1]
    
    n = len(A)
    m = len(B)
    
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    
    for i in range(n + 1):
        dp[i][0] = i
        
    for j in range(m + 1):
        dp[0][j] = j
        
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if A[i - 1] == B[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                insert_op = dp[i][j - 1]
                delete_op = dp[i - 1][j]
                replace_op = dp[i - 1][j - 1]
                dp[i][j] = 1 + min(insert_op, delete_op, replace_op)
                
    print(dp[n][m])

if __name__ == '__main__':
    solve()
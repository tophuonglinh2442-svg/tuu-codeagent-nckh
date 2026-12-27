import sys

def solve():
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    A = lines[0]
    B = lines[1] if len(lines) > 1 else ""
    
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
                insert_cost = dp[i][j - 1]
                delete_cost = dp[i - 1][j]
                replace_cost = dp[i - 1][j - 1]
                dp[i][j] = 1 + min(insert_cost, delete_cost, replace_cost)
                
    print(dp[n][m])
    
    i = n
    j = m
    ops = []
    
    while i > 0 or j > 0:
        if i > 0 and j > 0 and A[i - 1] == B[j - 1]:
            i -= 1
            j -= 1
        elif i > 0 and j > 0 and dp[i][j] == dp[i - 1][j - 1] + 1:
            ops.append(f"REPLACE {A[i - 1]} {B[j - 1]}")
            i -= 1
            j -= 1
        elif i > 0 and dp[i][j] == dp[i - 1][j] + 1:
            ops.append(f"DELETE {A[i - 1]}")
            i -= 1
        elif j > 0 and dp[i][j] == dp[i][j - 1] + 1:
            ops.append(f"INSERT {B[j - 1]}")
            j -= 1
            
    for op in reversed(ops):
        print(op)

if __name__ == '__main__':
    solve()
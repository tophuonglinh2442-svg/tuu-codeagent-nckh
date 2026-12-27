import sys

def solve():
    lines = sys.stdin.read().splitlines()
    if len(lines) < 2:
        return
    A = lines[0].strip()
    B = lines[1].strip()
    n = len(A)
    m = len(B)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if A[i - 1] == B[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    lcs_length = dp[n][m]
    i = n
    j = m
    lcs_chars = []
    while i > 0 and j > 0:
        if A[i - 1] == B[j - 1]:
            lcs_chars.append(A[i - 1])
            i -= 1
            j -= 1
        elif dp[i - 1][j] > dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    lcs_chars.reverse()
    lcs_str = "".join(lcs_chars)
    print(lcs_length)
    print(lcs_str)

if __name__ == "__main__":
    solve()
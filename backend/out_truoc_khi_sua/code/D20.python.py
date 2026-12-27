import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    s = int(input_data[1])
    coins = []
    for i in range(2, 2 + n):
        coins.append(int(input_data[i]))
    
    dp = [float('inf')] * (s + 1)
    dp[0] = 0
    
    for i in range(1, s + 1):
        for coin in coins:
            if i - coin >= 0:
                if dp[i - coin] + 1 < dp[i]:
                    dp[i] = dp[i - coin] + 1
                    
    if dp[s] == float('inf'):
        print(-1)
    else:
        print(dp[s])

if __name__ == '__main__':
    solve()
import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    c = int(input_data[1])
    
    items = []
    idx = 2
    for _ in range(n):
        w = int(input_data[idx])
        v = int(input_data[idx+1])
        items.append((w, v))
        idx += 2
        
    max_v = sum(v for _, v in items)
    INF = float('inf')
    dp = [INF] * (max_v + 1)
    dp[0] = 0
    
    for w, v in items:
        for val in range(max_v, v - 1, -1):
            if dp[val - v] != INF:
                if dp[val - v] + w < dp[val]:
                    dp[val] = dp[val - v] + w
                    
    ans = 0
    for val in range(max_v, -1, -1):
        if dp[val] <= c:
            ans = val
            break
            
    print(ans)

if __name__ == '__main__':
    solve()
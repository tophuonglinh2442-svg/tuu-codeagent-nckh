import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    capacity = int(input_data[1])
    
    weights = []
    values = []
    
    index = 2
    for _ in range(n):
        weights.append(int(input_data[index]))
        values.append(int(input_data[index + 1]))
        index += 2
        
    dp = [0] * (capacity + 1)
    
    for i in range(n):
        w = weights[i]
        v = values[i]
        for j in range(capacity, w - 1, -1):
            if dp[j - w] + v > dp[j]:
                dp[j] = dp[j - w] + v
                
    print(dp[capacity])

if __name__ == '__main__':
    solve()
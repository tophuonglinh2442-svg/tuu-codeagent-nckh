import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    arr = [int(x) for x in input_data[1:n+1]]
    
    dp = [1] * n
    parent = [-1] * n
    
    max_len = 1
    end_index = 0
    
    for i in range(n):
        for j in range(i):
            if arr[i] > arr[j] and dp[i] < dp[j] + 1:
                dp[i] = dp[j] + 1
                parent[i] = j
        if dp[i] > max_len:
            max_len = dp[i]
            end_index = i
            
    lis = []
    curr = end_index
    while curr != -1:
        lis.append(arr[curr])
        curr = parent[curr]
        
    lis.reverse()
    
    print(max_len)
    print(*(lis))

if __name__ == '__main__':
    solve()
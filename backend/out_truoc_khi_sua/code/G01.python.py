import sys
from collections import deque

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    m = int(input_data[1])
    
    adj = [[] for _ in range(n + 1)]
    idx = 2
    for _ in range(m):
        u = int(input_data[idx])
        v = int(input_data[idx+1])
        adj[u].append(v)
        adj[v].append(u)
        idx += 2
        
    s = int(input_data[idx])
    
    for i in range(1, n + 1):
        adj[i].sort()
        
    visited = [False] * (n + 1)
    queue = deque([s])
    visited[s] = True
    
    result = []
    
    while queue:
        u = queue.popleft()
        result.append(str(u))
        
        for v in adj[u]:
            if not visited[v]:
                visited[v] = True
                queue.append(v)
                
    print(' '.join(result))

if __name__ == '__main__':
    main()
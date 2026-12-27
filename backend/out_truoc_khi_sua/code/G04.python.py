import sys
from collections import deque

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    m = int(input_data[1])
    
    adj = [[] for _ in range(n + 1)]
    idx = 2
    for _ in range(m):
        u = int(input_data[idx])
        v = int(input_data[idx + 1])
        adj[u].append(v)
        adj[v].append(u)
        idx += 2
        
    a = int(input_data[idx])
    b = int(input_data[idx + 1])
    
    visited = [False] * (n + 1)
    queue = deque([a])
    visited[a] = True
    
    found = False
    while queue:
        curr = queue.popleft()
        if curr == b:
            found = True
            break
        for neighbor in adj[curr]:
            if not visited[neighbor]:
                visited[neighbor] = True
                queue.append(neighbor)
                
    if found:
        print("YES")
    else:
        print("NO")

if __name__ == '__main__':
    solve()
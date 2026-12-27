from collections import deque

def solve():
    import sys
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    m = int(input_data[1])
    s = int(input_data[2])
    t = int(input_data[3])
    
    adj = [[] for _ in range(n + 1)]
    idx = 4
    for _ in range(m):
        u = int(input_data[idx])
        v = int(input_data[idx+1])
        idx += 2
        adj[u].append(v)
        adj[v].append(u)
        
    distance = [-1] * (n + 1)
    queue = deque([s])
    distance[s] = 0
    
    while queue:
        current = queue.popleft()
        if current == t:
            break
        for neighbor in adj[current]:
            if distance[neighbor] == -1:
                distance[neighbor] = distance[current] + 1
                queue.append(neighbor)
                
    print(distance[t])

if __name__ == '__main__':
    solve()
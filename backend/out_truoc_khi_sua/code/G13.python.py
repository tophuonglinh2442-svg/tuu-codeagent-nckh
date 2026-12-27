import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    m = int(input_data[1])
    
    edges = []
    idx = 2
    for _ in range(m):
        u = int(input_data[idx])
        v = int(input_data[idx+1])
        w = int(input_data[idx+2])
        edges.append((u, v, w))
        idx += 3
        
    s = int(input_data[idx])
    t = int(input_data[idx+1])
    k = int(input_data[idx+2])
    
    inf = float('inf')
    dist = [inf] * (n + 1)
    dist[s] = 0
    
    for _ in range(k):
        new_dist = list(dist)
        for u, v, w in edges:
            if dist[u] != inf:
                if dist[u] + w < new_dist[v]:
                    new_dist[v] = dist[u] + w
        dist = new_dist
        
    if dist[t] == inf:
        print(-1)
    else:
        print(dist[t])

if __name__ == '__main__':
    solve()
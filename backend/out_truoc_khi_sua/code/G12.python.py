import sys
import heapq

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    m = int(input_data[1])
    
    graph = [[] for _ in range(n + 1)]
    idx = 2
    for _ in range(m):
        u = int(input_data[idx])
        v = int(input_data[idx+1])
        w = int(input_data[idx+2])
        graph[u].append((v, w))
        idx += 3
        
    s = int(input_data[idx])
    
    distances = {i: float('inf') for i in range(1, n + 1)}
    distances[s] = 0
    
    pq = [(0, s)]
    
    while pq:
        current_dist, u = heapq.heappop(pq)
        
        if current_dist > distances[u]:
            continue
            
        for v, weight in graph[u]:
            distance = current_dist + weight
            if distance < distances[v]:
                distances[v] = distance
                heapq.heappush(pq, (distance, v))
                
    max_dist = 0
    for i in range(1, n + 1):
        if distances[i] == float('inf'):
            print(-1)
            return
        if distances[i] > max_dist:
            max_dist = distances[i]
            
    print(max_dist)

if __name__ == '__main__':
    solve()
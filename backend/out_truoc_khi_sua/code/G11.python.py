import sys
import heapq

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    N = int(input_data[0])
    M = int(input_data[1])
    idx = 2
    adj = [[] for _ in range(N + 1)]
    for _ in range(M):
        u = int(input_data[idx])
        v = int(input_data[idx+1])
        w = int(input_data[idx+2])
        idx += 3
        adj[u].append((w, v))
        adj[v].append((w, u))
    S = int(input_data[idx])
    visited = [False] * (N + 1)
    min_heap = []
    visited[S] = True
    for w, v in adj[S]:
        heapq.heappush(min_heap, (w, v))
    total_weight = 0
    count = 1
    while min_heap and count < N:
        w, u = heapq.heappop(min_heap)
        if visited[u]:
            continue
        visited[u] = True
        total_weight += w
        count += 1
        for weight, v in adj[u]:
            if not visited[v]:
                heapq.heappush(min_heap, (weight, v))
    print(total_weight)

if __name__ == '__main__':
    solve()
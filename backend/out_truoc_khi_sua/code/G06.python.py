from collections import deque


def solve():
    import sys

    input_data = sys.stdin.read().split()
    if not input_data:
        return
    N = int(input_data[0])
    M = int(input_data[1])
    adj = [[] for _ in range(N + 1)]
    idx = 2
    for _ in range(M):
        u = int(input_data[idx])
        v = int(input_data[idx + 1])
        adj[u].append(v)
        adj[v].append(u)
        idx += 2
    A = int(input_data[idx])
    B = int(input_data[idx + 1])
    dist = [-1] * (N + 1)
    queue = deque([A])
    dist[A] = 0
    while queue:
        u = queue.popleft()
        if u == B:
            break
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                queue.append(v)
    print(dist[B])


if __name__ == '__main__':
    solve()
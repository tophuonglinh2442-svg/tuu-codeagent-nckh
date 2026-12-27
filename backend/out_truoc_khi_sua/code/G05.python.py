import sys

sys.setrecursionlimit(200000)


def has_cycle(u, p, adj, visited):
    visited[u] = True
    for v in adj[u]:
        if v == p:
            continue
        if visited[v]:
            return True
        if has_cycle(v, u, adj, visited):
            return True
    return False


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
        v = int(input_data[idx + 1])
        adj[u].append(v)
        adj[v].append(u)
        idx += 2
    visited = [False] * (n + 1)
    cycle_found = False
    for i in range(1, n + 1):
        if not visited[i]:
            if has_cycle(i, -1, adj, visited):
                cycle_found = True
                break
    if cycle_found:
        print("YES")
    else:
        print("NO")


if __name__ == "__main__":
    main()
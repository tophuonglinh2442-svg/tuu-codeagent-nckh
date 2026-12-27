import sys

sys.setrecursionlimit(200000)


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

    tin = [-1] * (n + 1)
    low = [-1] * (n + 1)
    timer = 0
    bridges = []

    def dfs(u, p):
        nonlocal timer
        tin[u] = low[u] = timer
        timer += 1
        for v in adj[u]:
            if v == p:
                continue
            if tin[v] != -1:
                low[u] = min(low[u], tin[v])
            else:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > tin[u]:
                    u_c, v_c = min(u, v), max(u, v)
                    bridges.append((u_c, v_c))

    for i in range(1, n + 1):
        if tin[i] == -1:
            dfs(i, -1)

    bridges.sort()
    print(len(bridges))
    for b in bridges:
        print(f"{b[0]} {b[1]}")


if __name__ == '__main__':
    solve()
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.StringTokenizer;

public class Main {
    static int n;
    static int m;
    static List<List<Integer>> adj;
    static int[] tin;
    static int[] low;
    static boolean[] visited;
    static int timer;
    static List<Main> bridges;

    static class Main implements Comparable<Main> {
        int u;
        int v;

        public Main(int u, int v) {
            if (u > v) {
                this.u = v;
                this.v = u;
            } else {
                this.u = u;
                this.v = v;
            }
        }

        @Override
        public int compareTo(Main other) {
            if (this.u != other.u) {
                return Integer.compare(this.u, other.u);
            }
            return Integer.compare(this.v, other.v);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tokenizer = new StringTokenizer(reader.readLine());
        n = Integer.parseInt(tokenizer.nextToken());
        m = Integer.parseInt(tokenizer.nextToken());

        adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) {
            adj.add(new ArrayList<>());
        }

        for (int i = 0; i < m; i++) {
            tokenizer = new StringTokenizer(reader.readLine());
            int u = Integer.parseInt(tokenizer.nextToken());
            int v = Integer.parseInt(tokenizer.nextToken());
            adj.get(u).add(v);
            adj.get(v).add(u);
        }

        tin = new int[n + 1];
        low = new int[n + 1];
        visited = new boolean[n + 1];
        timer = 0;
        bridges = new ArrayList<>();

        for (int i = 1; i <= n; i++) {
            if (!visited[i]) {
                dfs(i, -1);
            }
        }

        Collections.sort(bridges);

        System.out.println(bridges.size());
        for (Main edge : bridges) {
            System.out.println(edge.u + " " + edge.v);
        }
    }

    static void dfs(int u, int p) {
        visited[u] = true;
        tin[u] = low[u] = ++timer;
        for (int v : adj.get(u)) {
            if (v == p) {
                continue;
            }
            if (visited[v]) {
                low[u] = Math.min(low[u], tin[v]);
            } else {
                dfs(v, u);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > tin[u]) {
                    bridges.add(new Main(u, v));
                }
            }
        }
    }
}
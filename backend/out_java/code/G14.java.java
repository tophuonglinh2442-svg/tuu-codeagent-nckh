import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.util.StringTokenizer;
import java.util.ArrayList;
import java.util.Collections;

public class Main {
    static int n, m;
    static ArrayList<ArrayList<Integer>> adj;
    static int[] tin;
    static int[] low;
    static boolean[] visited;
    static int timer;
    static ArrayList<Edge> bridges;

    static class Edge implements Comparable<Edge> {
        int u;
        int v;

        Edge(int u, int v) {
            if (u > v) {
                this.u = v;
                this.v = u;
            } else {
                this.u = u;
                this.v = v;
            }
        }

        @Override
        public int compareTo(Edge other) {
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
        bridges = new ArrayList<>();
        timer = 0;
        for (int i = 1; i <= n; i++) {
            if (!visited[i]) {
                dfs(i, -1);
            }
        }
        Collections.sort(bridges);
        System.out.println(bridges.size());
        for (Edge edge : bridges) {
            System.out.println(edge.u + " " + edge.v);
        }
    }

    static void dfs(int v, int p) {
        visited[v] = true;
        tin[v] = low[v] = ++timer;
        for (int to : adj.get(v)) {
            if (to == p) {
                continue;
            }
            if (visited[to]) {
                low[v] = Math.min(low[v], tin[to]);
            } else {
                dfs(to, v);
                low[v] = Math.min(low[v], low[to]);
                if (low[to] > tin[v]) {
                    bridges.add(new Edge(v, to));
                }
            }
        }
    }
}
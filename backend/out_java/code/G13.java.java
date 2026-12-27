import java.util.Scanner;
import java.util.Arrays;

public class Main {
    static final long INF = Long.MAX_VALUE / 2;

    static class Edge {
        int u;
        int v;
        long w;

        Edge(int u, int v, long w) {
            this.u = u;
            this.v = v;
            this.w = w;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) {
            return;
        }
        int n = sc.nextInt();
        int m = sc.nextInt();

        Edge[] edges = new Edge[m];
        for (int i = 0; i < m; i++) {
            int u = sc.nextInt();
            int v = sc.nextInt();
            long w = sc.nextLong();
            edges[i] = new Edge(u, v, w);
        }

        int s = sc.nextInt();
        int t = sc.nextInt();
        int k = sc.nextInt();

        long[] dp = new long[n + 1];
        Arrays.fill(dp, INF);
        dp[s] = 0;

        long ans = (s == t) ? 0 : INF;

        for (int step = 1; step <= k; step++) {
            long[] nextDp = Arrays.copyOf(dp, n + 1);
            for (Edge edge : edges) {
                if (dp[edge.u] != INF) {
                    if (dp[edge.u] + edge.w < nextDp[edge.v]) {
                        nextDp[edge.v] = dp[edge.u] + edge.w;
                    }
                }
            }
            dp = nextDp;
            if (dp[t] < ans) {
                ans = dp[t];
            }
        }

        if (ans >= INF) {
            System.out.println(-1);
        } else {
            System.out.println(ans);
        }
    }
}
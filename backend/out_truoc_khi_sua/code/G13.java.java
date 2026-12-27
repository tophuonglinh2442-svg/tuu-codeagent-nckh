import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.util.StringTokenizer;
import java.util.Arrays;

public class Main {
    static class Main {
        int u, v, w;
        Main(int u, int v, int w) {
            this.u = u;
            this.v = v;
            this.w = w;
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String line = reader.readLine();
        if (line == null || line.trim().isEmpty()) return;
        StringTokenizer tokenizer = new StringTokenizer(line);
        int n = Integer.parseInt(tokenizer.nextToken());
        int m = Integer.parseInt(tokenizer.nextToken());
        
        Main[] edges = new Main[m];
        for (int i = 0; i < m; i++) {
            tokenizer = new StringTokenizer(reader.readLine());
            int u = Integer.parseInt(tokenizer.nextToken());
            int v = Integer.parseInt(tokenizer.nextToken());
            int w = Integer.parseInt(tokenizer.nextToken());
            edges[i] = new Main(u, v, w);
        }
        
        tokenizer = new StringTokenizer(reader.readLine());
        int s = Integer.parseInt(tokenizer.nextToken());
        int t = Integer.parseInt(tokenizer.nextToken());
        int k = Integer.parseInt(tokenizer.nextToken());
        
        long INF = 1000000000000L;
        long[][] dp = new long[n + 1][k + 1];
        for (int i = 1; i <= n; i++) {
            Arrays.fill(dp[i], INF);
        }
        
        dp[s][0] = 0;
        for (int j = 1; j <= k; j++) {
            for (int i = 1; i <= n; i++) {
                dp[i][j] = dp[i][j - 1];
            }
            for (int i = 0; i < m; i++) {
                int u = edges[i].u;
                int v = edges[i].v;
                int w = edges[i].w;
                if (dp[u][j - 1] != INF) {
                    if (dp[u][j - 1] + w < dp[v][j]) {
                        dp[v][j] = dp[u][j - 1] + w;
                    }
                }
            }
        }
        
        long ans = INF;
        for (int j = 0; j <= k; j++) {
            if (dp[t][j] < ans) {
                ans = dp[t][j];
            }
        }
        
        if (ans == INF) {
            System.out.println(-1);
        } else {
            System.out.println(ans);
        }
    }
}
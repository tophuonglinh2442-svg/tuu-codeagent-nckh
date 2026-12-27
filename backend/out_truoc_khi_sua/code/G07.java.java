import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.util.StringTokenizer;
import java.util.List;
import java.util.ArrayList;
import java.util.PriorityQueue;
import java.util.Comparator;
import java.util.Arrays;

public class Main {
    static class Edge {
        int to;
        int weight;
        
        public Edge(int to, int weight) {
            this.to = to;
            this.weight = weight;
        }
    }
    
    static class Main {
        int id;
        long dist;
        
        public Main(int id, long dist) {
            this.id = id;
            this.dist = dist;
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tokenizer = new StringTokenizer(reader.readLine());
        
        int n = Integer.parseInt(tokenizer.nextToken());
        int m = Integer.parseInt(tokenizer.nextToken());
        
        List<List<Edge>> graph = new ArrayList<>();
        for (int i = 0; i <= n; i++) {
            graph.add(new ArrayList<>());
        }
        
        for (int i = 0; i < m; i++) {
            tokenizer = new StringTokenizer(reader.readLine());
            int u = Integer.parseInt(tokenizer.nextToken());
            int v = Integer.parseInt(tokenizer.nextToken());
            int w = Integer.parseInt(tokenizer.nextToken());
            graph.get(u).add(new Edge(v, w));
            graph.get(v).add(new Edge(u, w));
        }
        
        tokenizer = new StringTokenizer(reader.readLine());
        int s = Integer.parseInt(tokenizer.nextToken());
        int t = Integer.parseInt(tokenizer.nextToken());
        
        long[] dist = new long[n + 1];
        Arrays.fill(dist, Long.MAX_VALUE);
        
        PriorityQueue<Main> pq = new PriorityQueue<>(Comparator.comparingLong(node -> node.dist));
        
        dist[s] = 0;
        pq.add(new Main(s, 0));
        
        while (!pq.isEmpty()) {
            Main current = pq.poll();
            int u = current.id;
            long d = current.dist;
            
            if (d > dist[u]) {
                continue;
            }
            
            if (u == t) {
                break;
            }
            
            for (Edge edge : graph.get(u)) {
                int v = edge.to;
                int weight = edge.weight;
                
                if (dist[u] + weight < dist[v]) {
                    dist[v] = dist[u] + weight;
                    pq.add(new Main(v, dist[v]));
                }
            }
        }
        
        if (dist[t] == Long.MAX_VALUE) {
            System.out.println(-1);
        } else {
            System.out.println(dist[t]);
        }
    }
}
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.util.StringTokenizer;
import java.util.List;
import java.util.ArrayList;
import java.util.PriorityQueue;

public class Main {
    static class Edge implements Comparable<Edge> {
        int to;
        int weight;

        public Edge(int to, int weight) {
            this.to = to;
            this.weight = weight;
        }

        @Override
        public int compareTo(Edge other) {
            return Integer.compare(this.weight, other.weight);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String line = reader.readLine();
        if (line == null || line.trim().isEmpty()) {
            return;
        }
        StringTokenizer tokenizer = new StringTokenizer(line);
        int n = Integer.parseInt(tokenizer.nextToken());
        int m = Integer.parseInt(tokenizer.nextToken());

        List<List<Edge>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) {
            adj.add(new ArrayList<>());
        }

        for (int i = 0; i < m; i++) {
            tokenizer = new StringTokenizer(reader.readLine());
            int u = Integer.parseInt(tokenizer.nextToken());
            int v = Integer.parseInt(tokenizer.nextToken());
            int w = Integer.parseInt(tokenizer.nextToken());
            adj.get(u).add(new Edge(v, w));
            adj.get(v).add(new Edge(u, w));
        }

        int startNode = Integer.parseInt(reader.readLine().trim());

        boolean[] visited = new boolean[n + 1];
        PriorityQueue<Edge> pq = new PriorityQueue<>();

        visited[startNode] = true;
        for (Edge edge : adj.get(startNode)) {
            pq.add(edge);
        }

        long totalWeight = 0;
        int countEdges = 0;

        while (!pq.isEmpty() && countEdges < n - 1) {
            Edge current = pq.poll();
            int nextNode = current.to;

            if (visited[nextNode]) {
                continue;
            }

            visited[nextNode] = true;
            totalWeight += current.weight;
            countEdges++;

            for (Edge edge : adj.get(nextNode)) {
                if (!visited[edge.to]) {
                    pq.add(edge);
                }
            }
        }

        System.out.println(totalWeight);
    }
}
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        long c = scanner.nextLong();
        long[] w = new long[n];
        int[] v = new int[n];
        int sumV = 0;
        for (int i = 0; i < n; i++) {
            w[i] = scanner.nextLong();
            v[i] = scanner.nextInt();
            sumV += v[i];
        }
        long[] dp = new long[sumV + 1];
        for (int i = 1; i <= sumV; i++) {
            dp[i] = Long.MAX_VALUE;
        }
        dp[0] = 0;
        for (int i = 0; i < n; i++) {
            long weight = w[i];
            int value = v[i];
            for (int j = sumV; j >= value; j--) {
                if (dp[j - value] != Long.MAX_VALUE) {
                    dp[j] = Math.min(dp[j], dp[j - value] + weight);
                }
            }
        }
        int maxV = 0;
        for (int i = 0; i <= sumV; i++) {
            if (dp[i] <= c) {
                maxV = i;
            }
        }
        System.out.println(maxV);
    }
}
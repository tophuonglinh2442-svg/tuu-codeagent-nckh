import java.util.Scanner;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        long c = scanner.nextLong();
        long[] w = new long[n];
        long[] v = new long[n];
        int sumV = 0;
        for (int i = 0; i < n; i++) {
            w[i] = scanner.nextLong();
            v[i] = scanner.nextLong();
            sumV += v[i];
        }
        long[] dp = new long[sumV + 1];
        Arrays.fill(dp, Long.MAX_VALUE);
        dp[0] = 0;
        for (int i = 0; i < n; i++) {
            long weight = w[i];
            long value = v[i];
            for (int j = sumV; j >= value; j--) {
                if (dp[j - (int)value] != Long.MAX_VALUE) {
                    dp[j] = Math.min(dp[j], dp[j - (int)value] + weight);
                }
            }
        }
        int ans = 0;
        for (int j = 0; j <= sumV; j++) {
            if (dp[j] <= c) {
                ans = j;
            }
        }
        System.out.println(ans);
    }
}
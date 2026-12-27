import java.util.Scanner;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        int s = scanner.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) {
            coins[i] = scanner.nextInt();
        }
        scanner.close();

        int[] dp = new int[s + 1];
        Arrays.fill(dp, s + 1);
        dp[0] = 0;

        for (int i = 1; i <= s; i++) {
            for (int coin : coins) {
                if (i >= coin) {
                    dp[i] = Math.min(dp[i], dp[i - coin] + 1);
                }
            }
        }

        if (dp[s] > s) {
            System.out.println(-1);
        } else {
            System.out.println(dp[s]);
        }
    }
}
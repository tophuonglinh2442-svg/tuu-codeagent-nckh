import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) {
            return;
        }
        int n = scanner.nextInt();
        int c = scanner.nextInt();
        int[] w = new int[n];
        int[] v = new int[n];
        for (int i = 0; i < n; i++) {
            w[i] = scanner.nextInt();
            v[i] = scanner.nextInt();
        }
        scanner.close();
        int[] dp = new int[c + 1];
        for (int i = 0; i < n; i++) {
            int weight = w[i];
            int value = v[i];
            for (int j = c; j >= weight; j--) {
                if (dp[j - weight] + value > dp[j]) {
                    dp[j] = dp[j - weight] + value;
                }
            }
        }
        System.out.println(dp[c]);
    }
}
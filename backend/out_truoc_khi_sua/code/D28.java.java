import java.util.Scanner;
import java.util.ArrayList;
import java.util.Collections;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextLine()) return;
        String A = scanner.nextLine();
        if (!scanner.hasNextLine()) return;
        String B = scanner.nextLine();
        
        int n = A.length();
        int m = B.length();
        int[][] dp = new int[n + 1][m + 1];
        
        for (int i = 0; i <= n; i++) {
            dp[i][0] = i;
        }
        for (int j = 0; j <= m; j++) {
            dp[0][j] = j;
        }
        
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                if (A.charAt(i - 1) == B.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    int insertOp = dp[i][j - 1] + 1;
                    int deleteOp = dp[i - 1][j] + 1;
                    int replaceOp = dp[i - 1][j - 1] + 1;
                    dp[i][j] = Math.min(Math.min(insertOp, deleteOp), replaceOp);
                }
            }
        }
        
        System.out.println(dp[n][m]);
        
        ArrayList<String> operations = new ArrayList<>();
        int i = n;
        int j = m;
        
        while (i > 0 || j > 0) {
            if (i > 0 && j > 0 && A.charAt(i - 1) == B.charAt(j - 1)) {
                i--;
                j--;
            } else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + 1) {
                operations.add("REPLACE " + A.charAt(i - 1) + " " + B.charAt(j - 1));
                i--;
                j--;
            } else if (i > 0 && dp[i][j] == dp[i - 1][j] + 1) {
                operations.add("DELETE " + A.charAt(i - 1));
                i--;
            } else if (j > 0 && dp[i][j] == dp[i][j - 1] + 1) {
                operations.add("INSERT " + B.charAt(j - 1));
                j--;
            }
        }
        
        Collections.reverse(operations);
        for (String op : operations) {
            System.out.println(op);
        }
    }
}
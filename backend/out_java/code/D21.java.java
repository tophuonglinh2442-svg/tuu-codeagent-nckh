import java.util.Scanner;
import java.util.ArrayList;
import java.util.Collections;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) {
            return;
        }
        int n = scanner.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = scanner.nextInt();
        }
        scanner.close();
        
        ArrayList<Integer> dp = new ArrayList<>();
        for (int x : a) {
            int idx = Collections.binarySearch(dp, x);
            if (idx < 0) {
                idx = -idx - 1;
            }
            if (idx < dp.size()) {
                dp.set(idx, x);
            } else {
                dp.add(x);
            }
        }
        
        System.out.println(dp.size());
    }
}
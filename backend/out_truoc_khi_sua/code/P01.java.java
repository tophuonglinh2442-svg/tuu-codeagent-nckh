import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        long sum = 0;
        int max = Integer.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            int current = scanner.nextInt();
            sum += current;
            if (i == 0 || current > max) {
                max = current;
            }
        }
        System.out.println(sum + " " + max);
    }
}
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        scanner.close();
        if (n <= 1) {
            System.out.println(1);
            return;
        }
        long first = 1;
        long second = 2;
        long current = 2;
        for (int i = 3; i <= n; i++) {
            current = first + second;
            first = second;
            second = current;
        }
        System.out.println(current);
    }
}
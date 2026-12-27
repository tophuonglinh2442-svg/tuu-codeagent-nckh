import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        scanner.close();
        
        if (n <= 0) {
            System.out.println(0);
            return;
        }
        
        if (n == 1) {
            System.out.println(1);
            return;
        }
        
        long prev2 = 1;
        long prev1 = 2;
        long current = 2;
        
        for (int i = 3; i <= n; i++) {
            current = prev1 + prev2;
            prev2 = prev1;
            prev1 = current;
        }
        
        System.out.println(current);
    }
}
import java.util.Objects;

public class TestMain {
    private static int passed = 0;
    private static int failed = 0;

    private static void test(String name, Runnable body) {
        try {
            body.run();
            passed++;
        } catch (Throwable error) {
            failed++;
            System.out.println("FAIL " + name + ": " + error);
        }
    }

    private static void eq(Object expected, Object actual) {
        if (!Objects.equals(expected, actual)) {
            throw new AssertionError("expected=" + expected + ", actual=" + actual);
        }
    }

    public static void main(String[] args) {
        test("canJump reaches the end when a path exists", () -> {
            eq(true, Solution.canJump(new int[]{2, 3, 1, 1, 4}));
            eq(false, Solution.canJump(new int[]{3, 2, 1, 0, 4}));
            eq(true, Solution.canJump(new int[]{0}));
            eq(true, Solution.canJump(new int[]{2, 0, 0}));
        });

        test("maxSubArray allows all-negative inputs", () -> {
            eq(6, Solution.maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));
            eq(-3, Solution.maxSubArray(new int[]{-3}));
            eq(-1, Solution.maxSubArray(new int[]{-2, -1, -3}));
        });

        test("rob handles empty and adjacent constraints", () -> {
            eq(4, Solution.rob(new int[]{1, 2, 3, 1}));
            eq(12, Solution.rob(new int[]{2, 7, 9, 3, 1}));
            eq(0, Solution.rob(new int[]{}));
            eq(5, Solution.rob(new int[]{5}));
        });

        test("climbStairs counts one-step and two-step choices", () -> {
            eq(1, Solution.climbStairs(1));
            eq(2, Solution.climbStairs(2));
            eq(3, Solution.climbStairs(3));
            eq(8, Solution.climbStairs(5));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

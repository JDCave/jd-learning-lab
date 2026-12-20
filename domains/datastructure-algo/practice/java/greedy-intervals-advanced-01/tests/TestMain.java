import java.util.Arrays;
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

    private static void eq2D(int[][] expected, int[][] actual) {
        if (!Arrays.deepEquals(expected, actual)) {
            throw new AssertionError("expected=" + Arrays.deepToString(expected) + ", actual=" + Arrays.deepToString(actual));
        }
    }

    public static void main(String[] args) {
        test("jump counts expansion layers", () -> {
            eq(2, Solution.jump(new int[]{2, 3, 1, 1, 4}));
            eq(2, Solution.jump(new int[]{2, 3, 0, 1, 4}));
            eq(0, Solution.jump(new int[]{0}));
        });

        test("merge combines overlapping intervals", () -> {
            eq2D(new int[][]{{1, 6}, {8, 10}, {15, 18}},
                Solution.merge(new int[][]{{1, 3}, {2, 6}, {8, 10}, {15, 18}}));
            eq2D(new int[][]{{1, 5}}, Solution.merge(new int[][]{{1, 5}}));
            eq2D(new int[][]{}, Solution.merge(new int[][]{}));
        });

        test("eraseOverlapIntervals keeps the earliest finishing intervals", () -> {
            eq(1, Solution.eraseOverlapIntervals(new int[][]{{1, 2}, {2, 3}, {3, 4}, {1, 3}}));
            eq(2, Solution.eraseOverlapIntervals(new int[][]{{1, 2}, {1, 2}, {1, 2}}));
            eq(0, Solution.eraseOverlapIntervals(new int[][]{}));
        });

        test("canCompleteCircuit finds the unique start", () -> {
            eq(3, Solution.canCompleteCircuit(new int[]{1, 2, 3, 4, 5}, new int[]{3, 4, 5, 1, 2}));
            eq(-1, Solution.canCompleteCircuit(new int[]{2, 3, 4}, new int[]{3, 4, 3}));
            eq(0, Solution.canCompleteCircuit(new int[]{2}, new int[]{2}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

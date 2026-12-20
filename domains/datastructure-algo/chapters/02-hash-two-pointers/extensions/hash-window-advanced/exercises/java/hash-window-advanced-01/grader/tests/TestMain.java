import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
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

    private static void eqArray(int[] expected, int[] actual) {
        if (!Arrays.equals(expected, actual)) {
            throw new AssertionError("expected=" + Arrays.toString(expected) + ", actual=" + Arrays.toString(actual));
        }
    }

    public static void main(String[] args) {
        test("threeSum removes duplicate triplets", () -> {
            List<List<Integer>> expected = new ArrayList<>();
            expected.add(Arrays.asList(-1, -1, 2));
            expected.add(Arrays.asList(-1, 0, 1));
            eq(expected, Solution.threeSum(new int[]{-1, 0, 1, 2, -1, -4}));
            eq(new ArrayList<>(), Solution.threeSum(new int[]{1, 2, 3}));
            eq(new ArrayList<>(), Solution.threeSum(new int[]{}));
        });

        test("minWindow finds the shortest covering substring", () -> {
            eq("BANC", Solution.minWindow("ADOBECODEBANC", "ABC"));
            eq("a", Solution.minWindow("a", "a"));
            eq("", Solution.minWindow("a", "aa"));
            eq("", Solution.minWindow("abc", ""));
        });

        test("checkInclusion checks fixed-length windows", () -> {
            eq(true, Solution.checkInclusion("ab", "eidbaooo"));
            eq(false, Solution.checkInclusion("ab", "eidboaoo"));
            eq(true, Solution.checkInclusion("a", "a"));
            eq(false, Solution.checkInclusion("abc", "ab"));
        });

        test("maxSlidingWindow uses a monotonic deque", () -> {
            eqArray(new int[]{3, 3, 5, 5, 6, 7},
                Solution.maxSlidingWindow(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3));
            eqArray(new int[]{1}, Solution.maxSlidingWindow(new int[]{1}, 1));
            eqArray(new int[]{3, 3, 5}, Solution.maxSlidingWindow(new int[]{1, 3, -1, -3, 5}, 3));
        });

        test("dailyTemperatures leaves unresolved days as zero", () -> {
            eqArray(new int[]{1, 1, 4, 2, 1, 1, 0, 0},
                Solution.dailyTemperatures(new int[]{73, 74, 75, 71, 69, 72, 76, 73}));
            eqArray(new int[]{0, 0, 0}, Solution.dailyTemperatures(new int[]{50, 50, 50}));
            eqArray(new int[]{0}, Solution.dailyTemperatures(new int[]{30}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

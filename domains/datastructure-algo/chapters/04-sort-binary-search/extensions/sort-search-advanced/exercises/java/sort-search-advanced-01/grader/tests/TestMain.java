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

    private static void check(boolean condition, String message) {
        if (!condition) {
            throw new AssertionError(message);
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

    private static void checkPeak(int[] nums, int index) {
        check(index >= 0 && index < nums.length, "peak index out of range");
        check(index == 0 || nums[index] > nums[index - 1], "left neighbor is not smaller");
        check(index == nums.length - 1 || nums[index] > nums[index + 1], "right neighbor is not smaller");
    }

    public static void main(String[] args) {
        test("inversionCount counts cross-interval pairs", () -> {
            eq(5, Solution.inversionCount(new int[]{7, 5, 6, 4}));
            eq(0, Solution.inversionCount(new int[]{1, 2, 3}));
            int[] input = {2, 1};
            eq(1, Solution.inversionCount(input));
            eqArray(new int[]{2, 1}, input);
        });

        test("searchRotated handles both ordered halves", () -> {
            eq(4, Solution.searchRotated(new int[]{4, 5, 6, 7, 0, 1, 2}, 0));
            eq(-1, Solution.searchRotated(new int[]{4, 5, 6, 7, 0, 1, 2}, 3));
            eq(0, Solution.searchRotated(new int[]{1}, 1));
            eq(-1, Solution.searchRotated(new int[]{1}, 0));
        });

        test("findPeakElement returns a valid peak", () -> {
            checkPeak(new int[]{1, 2, 3, 1}, Solution.findPeakElement(new int[]{1, 2, 3, 1}));
            checkPeak(new int[]{1, 2, 1, 3, 5, 6, 4}, Solution.findPeakElement(new int[]{1, 2, 1, 3, 5, 6, 4}));
            checkPeak(new int[]{5}, Solution.findPeakElement(new int[]{5}));
        });

        test("minEatingSpeed searches the minimal feasible speed", () -> {
            eq(4, Solution.minEatingSpeed(new int[]{3, 6, 7, 11}, 8));
            eq(30, Solution.minEatingSpeed(new int[]{30, 11, 23, 4, 20}, 5));
            eq(1, Solution.minEatingSpeed(new int[]{1}, 1));
        });

        test("myPow handles negative exponents and large exponents", () -> {
            check(Math.abs(Solution.myPow(2.0, 10) - 1024.0) < 1e-9, "2^10");
            check(Math.abs(Solution.myPow(2.0, -2) - 0.25) < 1e-9, "2^-2");
            check(Math.abs(Solution.myPow(2.0, 0) - 1.0) < 1e-9, "2^0");
            check(Math.abs(Solution.myPow(0.5, 4) - 0.0625) < 1e-9, "0.5^4");
        });

        test("sortColors sorts in place with three pointers", () -> {
            int[] colors = {2, 0, 2, 1, 1, 0};
            Solution.sortColors(colors);
            eqArray(new int[]{0, 0, 1, 1, 2, 2}, colors);
            int[] sorted = {0, 1, 2};
            Solution.sortColors(sorted);
            eqArray(new int[]{0, 1, 2}, sorted);
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

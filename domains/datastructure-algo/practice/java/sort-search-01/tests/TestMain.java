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

    private static void eqArray(int[] expected, int[] actual) {
        if (!Arrays.equals(expected, actual)) {
            throw new AssertionError("expected=" + Arrays.toString(expected) + ", actual=" + Arrays.toString(actual));
        }
    }

    public static void main(String[] args) {
        test("mergeSort sorts in place and keeps duplicates", () -> {
            int[] values = {5, 2, 9, 1, 5, 6};
            Solution.mergeSort(values);
            eqArray(new int[]{1, 2, 5, 5, 6, 9}, values);
            int[] empty = {};
            Solution.mergeSort(empty);
            eqArray(new int[]{}, empty);
            int[] single = {42};
            Solution.mergeSort(single);
            eqArray(new int[]{42}, single);
        });

        test("binarySearch returns an index or -1", () -> {
            int[] values = {1, 3, 5, 7};
            eq(2, Solution.binarySearch(values, 5));
            eq(-1, Solution.binarySearch(values, 2));
            eq(-1, Solution.binarySearch(new int[]{}, 1));
            eq(0, Solution.binarySearch(new int[]{1}, 1));
        });

        test("searchRange finds both bounds", () -> {
            eqArray(new int[]{3, 4}, Solution.searchRange(new int[]{5, 7, 7, 8, 8, 10}, 8));
            eqArray(new int[]{0, 0}, Solution.searchRange(new int[]{5, 7, 7, 8, 8, 10}, 5));
            eqArray(new int[]{-1, -1}, Solution.searchRange(new int[]{5, 7, 7, 8, 8, 10}, 6));
            eqArray(new int[]{-1, -1}, Solution.searchRange(new int[]{}, 1));
        });

        test("findMin handles rotated and unrotated arrays", () -> {
            eq(1, Solution.findMin(new int[]{3, 4, 5, 1, 2}));
            eq(0, Solution.findMin(new int[]{4, 5, 6, 7, 0, 1, 2}));
            eq(1, Solution.findMin(new int[]{1}));
            eq(1, Solution.findMin(new int[]{1, 2, 3, 4}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

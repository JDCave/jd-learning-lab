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
        test("twoSum finds indices for the only pair", () -> {
            eqArray(new int[]{0, 1}, Solution.twoSum(new int[]{2, 7, 11, 15}, 9));
            eqArray(new int[]{1, 2}, Solution.twoSum(new int[]{3, 2, 4}, 6));
            eqArray(new int[]{0, 1}, Solution.twoSum(new int[]{3, 3}, 6));
        });

        test("isAnagram compares character counts", () -> {
            eq(true, Solution.isAnagram("anagram", "nagaram"));
            eq(false, Solution.isAnagram("rat", "car"));
            eq(false, Solution.isAnagram("a", "ab"));
            eq(true, Solution.isAnagram("", ""));
        });

        test("lengthOfLongestSubstring shrinks after a repeated character", () -> {
            eq(3, Solution.lengthOfLongestSubstring("abcabcbb"));
            eq(3, Solution.lengthOfLongestSubstring("pwwkew"));
            eq(1, Solution.lengthOfLongestSubstring("bbbbb"));
            eq(1, Solution.lengthOfLongestSubstring(" "));
            eq(0, Solution.lengthOfLongestSubstring(""));
        });

        test("minSubArrayLen handles positive windows and missing answers", () -> {
            eq(2, Solution.minSubArrayLen(7, new int[]{2, 3, 1, 2, 4, 3}));
            eq(1, Solution.minSubArrayLen(4, new int[]{1, 4, 4}));
            eq(0, Solution.minSubArrayLen(100, new int[]{1, 2, 3}));
            eq(0, Solution.minSubArrayLen(1, new int[]{}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

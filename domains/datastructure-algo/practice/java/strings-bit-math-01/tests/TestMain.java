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

    private static boolean isPalindrome(String text) {
        int left = 0;
        int right = text.length() - 1;
        while (left < right) {
            if (text.charAt(left++) != text.charAt(right--)) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        test("strStr finds the first occurrence with KMP", () -> {
            eq(0, Solution.strStr("sadbutsad", "sad"));
            eq(-1, Solution.strStr("leetcode", "leeto"));
            eq(0, Solution.strStr("abc", ""));
            eq(-1, Solution.strStr("abc", "abcd"));
        });

        test("longestPalindrome returns a maximal palindrome substring", () -> {
            String first = Solution.longestPalindrome("babad");
            check(first != null && first.length() == 3 && isPalindrome(first), "babad should have palindrome of length 3");
            String second = Solution.longestPalindrome("cbbd");
            eq("bb", second);
            eq("a", Solution.longestPalindrome("a"));
            eq("", Solution.longestPalindrome(""));
        });

        test("myAtoi handles spaces, signs and overflow", () -> {
            eq(-42, Solution.myAtoi("   -42"));
            eq(4193, Solution.myAtoi("4193 with words"));
            eq(0, Solution.myAtoi("words and 987"));
            eq(0, Solution.myAtoi("   "));
            eq(Integer.MIN_VALUE, Solution.myAtoi("-91283472332"));
            eq(Integer.MAX_VALUE, Solution.myAtoi("91283472332"));
        });

        test("singleNumber uses XOR", () -> {
            eq(1, Solution.singleNumber(new int[]{2, 2, 1}));
            eq(4, Solution.singleNumber(new int[]{4, 1, 2, 1, 2}));
            eq(7, Solution.singleNumber(new int[]{7}));
        });

        test("countPrimes uses a sieve", () -> {
            eq(4, Solution.countPrimes(10));
            eq(0, Solution.countPrimes(0));
            eq(0, Solution.countPrimes(1));
            eq(0, Solution.countPrimes(2));
            eq(1, Solution.countPrimes(3));
        });

        test("multiply simulates digit by digit", () -> {
            eq("56088", Solution.multiply("123", "456"));
            eq("6", Solution.multiply("2", "3"));
            eq("0", Solution.multiply("0", "123"));
            eq("0", Solution.multiply("0", "0"));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

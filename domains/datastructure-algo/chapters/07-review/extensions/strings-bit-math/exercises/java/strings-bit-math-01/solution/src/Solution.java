public class Solution {
    public static int strStr(String haystack, String needle) {
        if (needle.isEmpty()) {
            return 0;
        }
        if (needle.length() > haystack.length()) {
            return -1;
        }
        int[] prefix = new int[needle.length()];
        for (int i = 1, j = 0; i < needle.length(); i++) {
            while (j > 0 && needle.charAt(i) != needle.charAt(j)) {
                j = prefix[j - 1];
            }
            if (needle.charAt(i) == needle.charAt(j)) {
                j++;
            }
            prefix[i] = j;
        }
        for (int i = 0, j = 0; i < haystack.length(); i++) {
            while (j > 0 && haystack.charAt(i) != needle.charAt(j)) {
                j = prefix[j - 1];
            }
            if (haystack.charAt(i) == needle.charAt(j)) {
                j++;
            }
            if (j == needle.length()) {
                return i - needle.length() + 1;
            }
        }
        return -1;
    }

    public static String longestPalindrome(String s) {
        if (s == null || s.isEmpty()) {
            return "";
        }
        int start = 0;
        int end = 0;
        for (int center = 0; center < s.length(); center++) {
            int oddLength = expand(s, center, center);
            if (oddLength > end - start + 1) {
                start = center - oddLength / 2;
                end = center + oddLength / 2;
            }
            int evenLength = expand(s, center, center + 1);
            if (evenLength > end - start + 1) {
                start = center - evenLength / 2 + 1;
                end = center + evenLength / 2;
            }
        }
        return s.substring(start, end + 1);
    }

    private static int expand(String s, int left, int right) {
        while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
            left--;
            right++;
        }
        return right - left - 1;
    }

    public static int myAtoi(String s) {
        int index = 0;
        int length = s.length();
        while (index < length && s.charAt(index) == ' ') {
            index++;
        }
        int sign = 1;
        if (index < length && (s.charAt(index) == '+' || s.charAt(index) == '-')) {
            sign = s.charAt(index) == '-' ? -1 : 1;
            index++;
        }
        int result = 0;
        while (index < length) {
            char ch = s.charAt(index);
            if (ch < '0' || ch > '9') {
                break;
            }
            int digit = ch - '0';
            if (result > (Integer.MAX_VALUE - digit) / 10) {
                return sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE;
            }
            result = result * 10 + digit;
            index++;
        }
        return sign * result;
    }

    public static int singleNumber(int[] nums) {
        int result = 0;
        for (int value : nums) {
            result ^= value;
        }
        return result;
    }

    public static int countPrimes(int n) {
        if (n <= 2) {
            return 0;
        }
        boolean[] composite = new boolean[n];
        int count = 0;
        for (int i = 2; i < n; i++) {
            if (!composite[i]) {
                count++;
                if ((long) i * i < n) {
                    for (int multiple = i * i; multiple < n; multiple += i) {
                        composite[multiple] = true;
                    }
                }
            }
        }
        return count;
    }

    public static String multiply(String num1, String num2) {
        if ("0".equals(num1) || "0".equals(num2)) {
            return "0";
        }
        int[] product = new int[num1.length() + num2.length()];
        for (int i = num1.length() - 1; i >= 0; i--) {
            for (int j = num2.length() - 1; j >= 0; j--) {
                int total = product[i + j + 1]
                    + (num1.charAt(i) - '0') * (num2.charAt(j) - '0');
                product[i + j + 1] = total % 10;
                product[i + j] += total / 10;
            }
        }
        StringBuilder result = new StringBuilder();
        for (int digit : product) {
            if (result.length() > 0 || digit != 0) {
                result.append(digit);
            }
        }
        return result.length() == 0 ? "0" : result.toString();
    }
}

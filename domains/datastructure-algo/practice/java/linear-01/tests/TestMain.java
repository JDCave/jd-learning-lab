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

    private static Solution.ListNode list(int... values) {
        Solution.ListNode dummy = new Solution.ListNode();
        Solution.ListNode current = dummy;
        for (int value : values) {
            current.next = new Solution.ListNode(value);
            current = current.next;
        }
        return dummy.next;
    }

    private static int[] toArray(Solution.ListNode head) {
        int size = 0;
        for (Solution.ListNode node = head; node != null; node = node.next) {
            size++;
        }
        int[] result = new int[size];
        int index = 0;
        for (Solution.ListNode node = head; node != null; node = node.next) {
            result[index++] = node.val;
        }
        return result;
    }

    public static void main(String[] args) {
        test("removeDuplicates keeps the first unique values", () -> {
            int[] nums = {0, 0, 1, 1, 1, 2, 2, 3, 3, 4};
            int length = Solution.removeDuplicates(nums);
            eq(5, length);
            eqArray(new int[]{0, 1, 2, 3, 4}, Arrays.copyOf(nums, length));
        });

        test("removeDuplicates handles empty and single-element arrays", () -> {
            eq(0, Solution.removeDuplicates(new int[]{}));
            eq(1, Solution.removeDuplicates(new int[]{7}));
            int[] allEqual = {2, 2, 2};
            eq(1, Solution.removeDuplicates(allEqual));
        });

        test("reverseList reverses a linked list", () -> {
            eqArray(new int[]{5, 4, 3, 2, 1}, toArray(Solution.reverseList(list(1, 2, 3, 4, 5))));
            eqArray(new int[]{1}, toArray(Solution.reverseList(list(1))));
            check(Solution.reverseList(null) == null, "empty list should return null");
        });

        test("isValid checks nested brackets", () -> {
            check(Solution.isValid("()[]{}"), "expected true for ()[]{}");
            check(Solution.isValid("([{}])"), "expected true for ([{}])");
            check(!Solution.isValid("(]"), "expected false for (]");
            check(!Solution.isValid("([)]"), "expected false for ([)]");
            check(!Solution.isValid("("), "expected false for (");
            check(Solution.isValid(""), "expected true for empty string");
        });

        test("MyQueue keeps FIFO order across interleaved operations", () -> {
            Solution.MyQueue queue = new Solution.MyQueue();
            check(queue.empty(), "new queue should be empty");
            queue.push(1);
            queue.push(2);
            queue.push(3);
            eq(1, queue.peek());
            eq(1, queue.pop());
            queue.push(4);
            eq(2, queue.pop());
            eq(3, queue.peek());
            eq(3, queue.pop());
            eq(4, queue.pop());
            check(queue.empty(), "queue should be empty after all pops");
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

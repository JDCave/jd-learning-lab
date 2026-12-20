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
        test("NumArray answers prefix-sum range queries", () -> {
            Solution.NumArray array = new Solution.NumArray(new int[]{-2, 0, 3, -5, 2, -1});
            eq(1, array.sumRange(0, 2));
            eq(-1, array.sumRange(2, 5));
            eq(-3, array.sumRange(0, 5));
        });

        test("corpFlightBookings applies difference-array updates", () -> {
            eqArray(new int[]{10, 55, 45, 25, 25},
                Solution.corpFlightBookings(new int[][]{{1, 2, 10}, {2, 3, 20}, {2, 5, 25}}, 5));
            eqArray(new int[]{10, 30, 20},
                Solution.corpFlightBookings(new int[][]{{1, 2, 10}, {2, 3, 20}}, 3));
        });

        test("trap counts water between bars", () -> {
            eq(6, Solution.trap(new int[]{0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}));
            eq(9, Solution.trap(new int[]{4, 2, 0, 3, 2, 5}));
            eq(0, Solution.trap(new int[]{1, 2}));
            eq(0, Solution.trap(new int[]{}));
        });

        test("spiralOrder handles rectangular matrices", () -> {
            List<Integer> expected = Arrays.asList(1, 2, 3, 6, 9, 8, 7, 4, 5);
            eq(expected, Solution.spiralOrder(new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}));
            eq(Arrays.asList(1, 2, 3), Solution.spiralOrder(new int[][]{{1, 2, 3}}));
            eq(new ArrayList<>(), Solution.spiralOrder(new int[][]{}));
        });

        test("reverseKGroup reverses complete groups only", () -> {
            eqArray(new int[]{2, 1, 4, 3, 5}, toArray(Solution.reverseKGroup(list(1, 2, 3, 4, 5), 2)));
            eqArray(new int[]{3, 2, 1, 4, 5}, toArray(Solution.reverseKGroup(list(1, 2, 3, 4, 5), 3)));
            eqArray(new int[]{1, 2}, toArray(Solution.reverseKGroup(list(1, 2), 1)));
            eqArray(new int[]{1, 2, 3}, toArray(Solution.reverseKGroup(list(1, 2, 3), 5)));
        });

        test("hasCycle detects loops without modifying the list", () -> {
            Solution.ListNode a = new Solution.ListNode(1);
            Solution.ListNode b = new Solution.ListNode(2);
            Solution.ListNode c = new Solution.ListNode(3);
            a.next = b;
            b.next = c;
            c.next = b;
            check(Solution.hasCycle(a), "cycle 1->2->3->2 should be detected");
            check(!Solution.hasCycle(list(1, 2, 3)), "acyclic list should return false");
            check(!Solution.hasCycle(null), "empty list has no cycle");
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}

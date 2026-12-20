public class Solution {
    public static boolean canJump(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) {
                return false;
            }
            farthest = Math.max(farthest, i + nums[i]);
            if (farthest >= nums.length - 1) {
                return true;
            }
        }
        return false;
    }

    public static int maxSubArray(int[] nums) {
        int current = nums[0];
        int best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            current = Math.max(nums[i], current + nums[i]);
            best = Math.max(best, current);
        }
        return best;
    }

    public static int rob(int[] nums) {
        int previousTwo = 0;
        int previousOne = 0;
        for (int amount : nums) {
            int current = Math.max(previousOne, previousTwo + amount);
            previousTwo = previousOne;
            previousOne = current;
        }
        return previousOne;
    }

    public static int climbStairs(int n) {
        if (n <= 2) {
            return n;
        }
        int previousTwo = 1;
        int previousOne = 2;
        for (int i = 3; i <= n; i++) {
            int current = previousOne + previousTwo;
            previousTwo = previousOne;
            previousOne = current;
        }
        return previousOne;
    }
}

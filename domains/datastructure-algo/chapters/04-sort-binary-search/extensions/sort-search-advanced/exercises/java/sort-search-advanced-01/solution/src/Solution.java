public class Solution {
    public static int inversionCount(int[] nums) {
        int[] values = nums.clone();
        return mergeCount(values, 0, values.length - 1);
    }

    private static int mergeCount(int[] nums, int left, int right) {
        if (left >= right) {
            return 0;
        }
        int mid = left + (right - left) / 2;
        int count = mergeCount(nums, left, mid) + mergeCount(nums, mid + 1, right);
        int[] temp = new int[right - left + 1];
        int i = left;
        int j = mid + 1;
        int index = 0;
        while (i <= mid && j <= right) {
            if (nums[i] <= nums[j]) {
                temp[index++] = nums[i++];
            } else {
                count += mid - i + 1;
                temp[index++] = nums[j++];
            }
        }
        while (i <= mid) {
            temp[index++] = nums[i++];
        }
        while (j <= right) {
            temp[index++] = nums[j++];
        }
        for (int value : temp) {
            nums[left++] = value;
        }
        return count;
    }

    public static int searchRotated(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[left] <= nums[mid]) {
                if (target >= nums[left] && target < nums[mid]) {
                    right = mid - 1;
                } else {
                    left = mid + 1;
                }
            } else {
                if (target > nums[mid] && target <= nums[right]) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        }
        return -1;
    }

    public static int findPeakElement(int[] nums) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] < nums[mid + 1]) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }
        return left;
    }

    public static int minEatingSpeed(int[] piles, int h) {
        int high = 0;
        for (int pile : piles) {
            high = Math.max(high, pile);
        }
        int low = 1;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (canFinish(piles, mid, h)) {
                high = mid;
            } else {
                low = mid + 1;
            }
        }
        return low;
    }

    private static boolean canFinish(int[] piles, int speed, int hours) {
        long used = 0;
        for (int pile : piles) {
            used += (pile + speed - 1) / speed;
            if (used > hours) {
                return false;
            }
        }
        return true;
    }

    public static double myPow(double x, int n) {
        if (n < 0) {
            return 1.0 / power(x, -(long) n);
        }
        return power(x, n);
    }

    private static double power(double base, long exponent) {
        if (exponent == 0) {
            return 1.0;
        }
        double half = power(base, exponent / 2);
        if (exponent % 2 == 0) {
            return half * half;
        }
        return half * half * base;
    }

    public static void sortColors(int[] nums) {
        int left = 0;
        int current = 0;
        int right = nums.length - 1;
        while (current <= right) {
            if (nums[current] == 0) {
                swap(nums, left++, current++);
            } else if (nums[current] == 2) {
                swap(nums, current, right--);
            } else {
                current++;
            }
        }
    }

    private static void swap(int[] nums, int first, int second) {
        int temp = nums[first];
        nums[first] = nums[second];
        nums[second] = temp;
    }
}

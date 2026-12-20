# greedy-dp-01：贪心选择与一维动态规划

**层级：20% Core（20% 核心）**

## 目标

区分“维护当前最远可达位置”的贪心和“保存子问题结果”的动态规划，并为状态写出初始化、转移和返回规则。

## 需要实现

打开 `practice/java/greedy-dp-01/src/Solution.java`：

1. `canJump(int[] nums)`
   从下标 0 出发，每次可以从下标 i 跳到任意 `i + k`（`1 <= k <= nums[i]`）。判断能否到达最后一个下标。数组长度至少为 1。
2. `maxSubArray(int[] nums)`
   返回和最大的连续子数组的和。数组非空，元素可为负数。
3. `rob(int[] nums)`
   房屋沿街排列，不能同时偷相邻两间。返回能偷到的最大金额。空数组返回 0。
4. `climbStairs(int n)`
   每次可以爬 1 级或 2 级台阶，返回爬到第 n 级的方法数。`n >= 1`。

## 行为示例

```java
Solution.canJump(new int[]{2, 3, 1, 1, 4});           // true
Solution.maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}); // 6
Solution.rob(new int[]{2, 7, 9, 3, 1});               // 12
Solution.climbStairs(5);                              // 8
```

## 边界与约定

- `maxSubArray` 必须返回一个非空连续子数组的和；全为负数时返回最大的那个负数。
- `rob` 的数组可能为空；空数组返回 0。
- `canJump` 中如果当前最远可达位置已经覆盖最后一个下标，可以提前返回。
- `climbStairs` 的递推只依赖前两个状态，可以用两个变量压缩空间。

## 本地验证

在 `practice/java/greedy-dp-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 跳跃游戏维护 `farthest`，扫描到下标 i 时如果 `i > farthest`，说明无法到达 i。
- 最大子数组的转移是“接上之前的子数组，或从当前元素重新开始”。
- 打家劫舍的递推是“不偷当前房屋，或偷当前房屋并加上前两间的最优值”。
- 爬楼梯的初始值是 `n = 1` 时为 1，`n = 2` 时为 2。

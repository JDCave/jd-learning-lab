# dp-knapsack-sequence-advanced-01：背包、序列与编辑距离动态规划

**层级：80% Extension（80% 扩展）**

## 目标

练习 01 背包、完全背包、序列动态规划和二维编辑距离。每个方法完成后都要写出状态、转移、初始化和遍历顺序。

## 需要实现

打开 `practice/java/dp-knapsack-sequence-advanced-01/src/Solution.java`：

1. `coinChange(int[] coins, int amount)`
   每种硬币数量不限，返回凑出金额所需的最少硬币数；无法凑出返回 -1。金额为 0 时返回 0。
2. `canPartition(int[] nums)`
   判断数组能否分成两个和相等的子集。
3. `lengthOfLIS(int[] nums)`
   返回最长严格递增子序列的长度。
4. `longestCommonSubsequence(String text1, String text2)`
   返回两个字符串的最长公共子序列长度。
5. `minDistance(String word1, String word2)`
   返回把 `word1` 变成 `word2` 的最少编辑次数，允许插入、删除和替换一个字符。
6. `longestPalindromeSubseq(String s)`
   返回字符串的最长回文子序列长度。

## 行为示例

```java
Solution.coinChange(new int[]{1, 2, 5}, 11); // 3
Solution.canPartition(new int[]{1, 5, 11, 5}); // true
Solution.lengthOfLIS(new int[]{10, 9, 2, 5, 3, 7, 101, 18}); // 4
Solution.longestCommonSubsequence("abcde", "ace"); // 3
Solution.minDistance("horse", "ros"); // 3
Solution.longestPalindromeSubseq("bbbab"); // 4
```

## 边界与约定

- 硬币数组可能为空；金额为负数的行为未定义，测试不会传入。
- 分割等和子集的总和为奇数时直接返回 false。
- 最长公共子序列和编辑距离的空字符串状态需要初始化。
- 回文子序列的长度为 1 或 2 时需要单独处理，避免访问空区间。

## 本地验证

在 `practice/java/dp-knapsack-sequence-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 零钱兑换是完全背包：外层金额或外层硬币都可以，但转移方向要一致。
- 分割等和子集是 01 背包：内层容量从大到小，避免同一物品重复使用。
- 最长递增子序列可以用 O(n^2) 状态，也可以用贪心加二分维护最小结尾。
- 编辑距离的三条转移分别对应删除、插入和替换。

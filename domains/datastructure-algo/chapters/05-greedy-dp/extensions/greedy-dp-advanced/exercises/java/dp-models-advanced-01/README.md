# dp-models-advanced-01：树形、状态机与字符串切分动态规划

**层级：80% Extension（80% 扩展）**

## 目标

练习三类状态设计：树上“选/不选”状态、股票交易的状态机，以及字符串前缀能否被切分。重点是把状态含义写清楚。

## 需要实现

打开 `practice/java/dp-models-advanced-01/src/Solution.java`：

1. `robIII(TreeNode root)`
   房屋排列成一棵二叉树，不能同时选择相邻的父子节点。返回最大金额。
2. `maxProfitTwoTransactions(int[] prices)`
   最多完成两笔买卖交易，但不能在同一天同时买入和卖出，卖出后才能再次买入。返回最大利润。价格数组可为空。
3. `wordBreak(String s, List<String> wordDict)`
   判断字符串能否由字典中的单词拼接而成。单词可以重复使用。
4. `calculateMinimumHP(int[][] dungeon)`
   骑士从左上角走到右下角，每次只能向右或向下移动。生命值必须始终大于 0，返回到达终点所需的最小初始生命值。

## 行为示例

```java
Solution.robIII(tree); // [3,2,3,null,3,null,1] 返回 7
Solution.maxProfitTwoTransactions(new int[]{3, 3, 5, 0, 0, 3, 1, 4}); // 6
Solution.wordBreak("leetcode", Arrays.asList("leet", "code"));        // true
Solution.calculateMinimumHP(new int[][]{{-2, -3, 3}, {-5, -10, 1}, {10, 30, -5}}); // 7
```

## 边界与约定

- 树可能为空；空树返回 0。
- 最多两笔交易允许只做一笔或不交易。
- 单词字典中的字符串可能重复；`s` 为空时返回 true。
- 地下城网格至少有一个格子；生命值不能变成 0。

## 本地验证

在 `practice/java/dp-models-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 打家劫舍 III 的每个节点返回两个值：选择当前节点和不选择当前节点的最大金额。
- 股票状态机维护 `buy1`、`sell1`、`buy2`、`sell2` 四个状态，按天更新。
- 单词拆分定义 `dp[i]` 为前 i 个字符能否切分；枚举最后一个单词的起点。
- 地下城游戏需要从右下角向左上角推导，因为当前生命值取决于后续格子需要多少生命值。

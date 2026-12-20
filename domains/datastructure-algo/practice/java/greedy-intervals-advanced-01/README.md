# greedy-intervals-advanced-01：跳跃游戏 II、合并区间与加油站

**层级：80% Extension（80% 扩展）**

## 目标

练习按右端点排序、按层扩展可达范围和用总剩余量判断回路的贪心策略，并说明每个策略的交换论证或反例条件。

## 需要实现

打开 `practice/java/greedy-intervals-advanced-01/src/Solution.java`：

1. `jump(int[] nums)`
   从下标 0 出发，每次最多跳 `nums[i]` 步，返回到达最后一个下标的最少跳跃次数。保证可以到达。
2. `merge(int[][] intervals)`
   合并所有重叠区间，返回按起点升序排列的不重叠区间。`[1,3]` 和 `[2,6]` 视为重叠。
3. `eraseOverlapIntervals(int[][] intervals)`
   返回使剩余区间互不重叠所需移除的最少区间数量。
4. `canCompleteCircuit(int[] gas, int[] cost)`
   加油站闭环问题：从某个加油站出发，油箱初始为空，能否绕行一周。存在解时返回起点下标，否则返回 -1。保证答案唯一。

## 行为示例

```java
Solution.jump(new int[]{2, 3, 1, 1, 4}); // 2
Solution.merge(new int[][]{{1, 3}, {2, 6}, {8, 10}}); // [[1, 6], [8, 10]]
Solution.eraseOverlapIntervals(new int[][]{{1, 2}, {2, 3}, {3, 4}, {1, 3}}); // 1
Solution.canCompleteCircuit(new int[]{1, 2, 3, 4, 5}, new int[]{3, 4, 5, 1, 2}); // 3
```

## 边界与约定

- 跳跃游戏 II 的数组长度可能为 1，此时跳跃次数为 0。
- 合并区间可能为空数组；排序时不要修改输入的区间对象内部数据。
- 无重叠区间按右端点排序后，选择结束最早的区间；删除数组也可能为空。
- 加油站问题中，如果总油量小于总消耗，直接返回 -1。

## 本地验证

在 `practice/java/greedy-intervals-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 跳跃游戏 II 维护当前层的结束位置 `currentEnd` 和最远可达位置 `farthest`；走到层尾时跳跃次数加一。
- 合并区间按左端点排序，记录当前合并后的右端点。
- 无重叠区间按右端点升序排序，每次选择结束最早的区间。
- 加油站问题维护总剩余量和当前剩余量；当前剩余量为负时，从下一个站点重新开始。

# linear-advanced-01：前缀和、差分数组与链表进阶

**层级：80% Extension（80% 扩展）**

## 目标

把核心章节的数组和链表操作扩展到区间查询、区间更新、矩阵模拟、原地计算和分组反转。完成后应能说明每个方法的额外空间和操作顺序。

## 需要实现

打开 `practice/java/linear-advanced-01/src/Solution.java`：

1. `NumArray(int[] nums)` 与 `sumRange(int left, int right)`
   构造前缀和，使每次区间和查询为 O(1)。下标 `left`、`right` 有效。
2. `corpFlightBookings(int[][] bookings, int n)`
   每个预订 `[first, last, seats]` 表示从 `first` 到 `last`（从 1 开始，包含两端）增加 `seats` 个座位。返回长度为 n 的数组，数组下标 0 对应航班 1。
3. `trap(int[] height)`
   给定非负高度数组，返回能接住的雨水总量。
4. `spiralOrder(int[][] matrix)`
   按顺时针螺旋顺序返回矩阵中的所有元素。空矩阵返回空列表。
5. `reverseKGroup(ListNode head, int k)`
   每 k 个节点一组反转链表；最后不足 k 个的节点保持原顺序。`k >= 1`。
6. `hasCycle(ListNode head)`
   判断单链表是否有环。

## 行为示例

```java
Solution.NumArray array = new Solution.NumArray(new int[]{-2, 0, 3, -5, 2, -1});
array.sumRange(0, 2); // 1

Solution.corpFlightBookings(new int[][]{{1, 2, 10}, {2, 3, 20}}, 3); // [10, 30, 20]
Solution.trap(new int[]{0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}); // 6
Solution.reverseKGroup(list(1, 2, 3, 4, 5), 2); // 2 -> 1 -> 4 -> 3 -> 5
```

## 边界与约定

- 前缀和数组长度为 `n + 1`，区间和是 `prefix[right + 1] - prefix[left]`。
- 差分数组更新区间时，若 `right + 1 < n` 需要减去同样的值。
- `trap` 的数组可能为空或只有一个元素。
- 矩阵可能是空矩阵，或者只有一行/一列。
- `reverseKGroup` 中 `k` 大于链表长度时，整条链表保持不变。
- `hasCycle` 不应修改链表结构。

## 本地验证

在 `practice/java/linear-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 接雨水可以用左右两遍扫描保存左右最大值，也可以用双指针维护两侧最大高度。
- 螺旋遍历维护上、下、左、右四个边界，每遍历一条边后收缩对应边界。
- 分组反转先检查剩余长度是否达到 k，再保存区间前驱和后继，最后反转区间内部指针。
- 判环使用快慢指针；不要用 `HashSet` 作为唯一方案，练习目的是一次遍历和 O(1) 额外空间。

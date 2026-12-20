# sort-search-advanced-01：逆序对、二分变体与分治

**层级：80% Extension（80% 扩展）**

## 目标

在归并排序和基础二分之上，练习合并阶段计数、旋转数组查找、二分答案和分治幂函数。

## 需要实现

打开 `practice/java/sort-search-advanced-01/src/Solution.java`：

1. `inversionCount(int[] nums)`
   返回数组中的逆序对数量，即满足 `i < j` 且 `nums[i] > nums[j]` 的数对数量。不要修改输入数组。
2. `searchRotated(int[] nums, int target)`
   在原本非递减、可能旋转且元素互不相同的数组中查找目标值，返回下标；不存在返回 -1。
3. `findPeakElement(int[] nums)`
   返回任意一个峰值元素的下标。峰值满足 `nums[i] > nums[i-1]` 且 `nums[i] > nums[i+1]`，边界可视为负无穷。相邻元素互不相同。
4. `minEatingSpeed(int[] piles, int h)`
   每小时可以选择一堆香蕉并吃 `k` 根，返回在 h 小时内吃完所有香蕉的最小速度 `k`。
5. `myPow(double x, int n)`
   计算 x 的 n 次幂，n 可以为负数。
6. `sortColors(int[] nums)`
   原地把只含 0、1、2 的数组按 0、1、2 的顺序排列。

## 行为示例

```java
Solution.inversionCount(new int[]{7, 5, 6, 4}); // 5
Solution.searchRotated(new int[]{4, 5, 6, 7, 0, 1, 2}, 0); // 4
Solution.minEatingSpeed(new int[]{3, 6, 7, 11}, 8); // 4
Solution.myPow(2.0, 10); // 1024.0
```

## 边界与约定

- 逆序对统计在归并的合并阶段完成；只统计相邻元素会漏掉跨区间数对。
- 旋转数组搜索可以返回任意一个匹配下标；元素互不相同。
- 峰值数组长度为 1 时返回 0；如果存在多个峰值，返回任意一个即可。
- `myPow` 对 `n = Integer.MIN_VALUE` 需要先转成 `long` 再取负，避免溢出。
- `sortColors` 不要使用额外的非原地数组；测试会检查原数组。

## 本地验证

在 `practice/java/sort-search-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 逆序对在合并两个有序区间时，如果右侧元素更小，左侧剩余元素都与它组成逆序对。
- 旋转数组搜索先判断 `nums[left] <= nums[mid]` 是否成立，再判断目标是否在有序半区。
- 查找峰值时比较 `nums[mid]` 与 `nums[mid + 1]`，峰值在较大元素的一侧。
- 二分答案时，可行性函数 `canFinish(speed)` 必须随 speed 增大而单调。
- 颜色分类使用三个指针，把 0 放左边、2 放右边，中间自然剩下 1。

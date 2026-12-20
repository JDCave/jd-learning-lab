# sort-search-01：归并排序、二分查找与边界查找

**层级：20% Core（20% 核心）**

## 目标

手写归并排序，写出闭区间二分查找，并在有序数组中查找目标值的第一个和最后一个位置。完成后应能说明循环不变量和区间收缩规则。

## 需要实现

打开 `practice/java/sort-search-01/src/Solution.java`：

1. `mergeSort(int[] nums)`
   原地按非递减顺序排序。空数组和单元素数组保持不变。
2. `binarySearch(int[] nums, int target)`
   在非递减数组中查找目标值。找到一个下标即可；不存在时返回 -1。
3. `searchRange(int[] nums, int target)`
   返回目标值在非递减数组中的第一个和最后一个下标；不存在时返回 `[-1, -1]`。
4. `findMin(int[] nums)`
   数组原本非递减，可能在某处旋转。返回数组中的最小值。数组非空，元素互不相同。

## 行为示例

```java
int[] values = {5, 2, 9, 1, 5, 6};
Solution.mergeSort(values); // values 变为 {1, 2, 5, 5, 6, 9}

Solution.binarySearch(new int[]{1, 3, 5, 7}, 5);       // 2
Solution.searchRange(new int[]{5, 7, 7, 8, 8, 10}, 8); // [3, 4]
Solution.findMin(new int[]{3, 4, 5, 1, 2});            // 1
```

## 边界与约定

- 二分查找使用闭区间时，循环条件是 `left <= right`；收缩时排除已经检查过的中点。
- `searchRange` 中两次二分分别寻找左边界和右边界，不要只找到任意一个位置。
- 旋转数组可能没有旋转，此时最小值在下标 0。
- 归并排序的临时数组长度不要超过当前区间长度，合并后复制回原数组。

## 本地验证

在 `practice/java/sort-search-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 归并排序先递归左右两半，再合并两个有序区间。
- 二分查找中，`mid = left + (right - left) / 2` 可以避免 `left + right` 溢出。
- 找左边界时，找到目标后继续在左半区间搜索；找右边界时继续在右半区间搜索。
- 旋转数组找最小值时，与右端点比较，判断最小值在 mid 左侧还是右侧。

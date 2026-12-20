# hash-window-advanced-01：三数之和、窗口计数与单调结构

**层级：80% Extension（80% 扩展）**

## 目标

练习排序加双指针去重、带字符计数的滑动窗口，以及用单调栈和单调队列维护“下一个更大值”和窗口最值。

## 需要实现

打开 `practice/java/hash-window-advanced-01/src/Solution.java`：

1. `threeSum(int[] nums)`
   返回所有和为 0 的三元组，三元组不能重复，结果顺序不限。
2. `minWindow(String s, String t)`
   返回 `s` 中覆盖 `t` 所有字符（含次数）的最短子串；不存在时返回空字符串。`t` 为空时返回空字符串。
3. `checkInclusion(String s1, String s2)`
   判断 `s1` 的某个排列是否是 `s2` 的连续子串。
4. `maxSlidingWindow(int[] nums, int k)`
   返回每个大小为 `k` 的连续窗口中的最大值。`nums` 非空，`k >= 1`。
5. `dailyTemperatures(int[] temperatures)`
   返回每一天距离下一个更高温度的天数；不存在更高温度时为 0。

## 行为示例

```java
Solution.threeSum(new int[]{-1, 0, 1, 2, -1, -4}); // [[-1, -1, 2], [-1, 0, 1]]
Solution.minWindow("ADOBECODEBANC", "ABC");          // "BANC"
Solution.checkInclusion("ab", "eidbaooo");           // true
Solution.maxSlidingWindow(new int[]{1, 3, -1, -3, 5}, 3); // [3, 3, 5]
Solution.dailyTemperatures(new int[]{73, 74, 75, 71, 69, 72, 76, 73}); // [1, 1, 4, 2, 1, 1, 0, 0]
```

## 边界与约定

- `threeSum` 的数组长度可能小于 3，此时返回空列表；三元组内按非递减顺序排列。
- `minWindow` 和 `checkInclusion` 的字符串可能为空；字符计数需要处理大小写。
- `maxSlidingWindow` 的 `k` 不超过数组长度；单调队列保存下标而不是值。
- `dailyTemperatures` 的温度可能相同；严格大于才计入答案。

## 本地验证

在 `practice/java/hash-window-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 三数之和先排序，固定第一个数后用左右指针；固定值重复或指针值重复时跳过。
- 最小覆盖子串维护“还需要多少个不同字符”与“已经满足的不同字符数”。
- 字符串排列使用固定长度窗口，窗口长度达到 `s1.length()` 时比较计数数组。
- 滑动窗口最大值使用单调队列：新元素进入时弹出队尾较小值，窗口左端离开时弹出队首过期下标。
- 每日温度使用单调栈保存尚未找到更高温度的下标。

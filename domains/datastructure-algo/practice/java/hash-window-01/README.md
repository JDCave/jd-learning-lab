# hash-window-01：哈希计数、双指针与滑动窗口

**层级：20% Core（20% 核心）**

## 目标

用哈希映射完成存在性判断和频次统计，用滑动窗口维护连续子串或子数组的状态。完成后应能说明每个窗口左右边界为什么只前进不后退。

## 需要实现

打开 `practice/java/hash-window-01/src/Solution.java`：

1. `twoSum(int[] nums, int target)`
   返回两个下标，使对应元素之和等于 `target`。题目保证恰好存在一组答案；同一个元素不能使用两次。返回顺序不限。
2. `isAnagram(String s, String t)`
   判断两个字符串是否由相同字符按相同次数组成。空字符串视为互为异位词。
3. `lengthOfLongestSubstring(String s)`
   返回不含重复字符的最长连续子串长度。空字符串返回 0。
4. `minSubArrayLen(int target, int[] nums)`
   给定正整数数组和正整数目标，返回和大于或等于 `target` 的最短连续子数组长度；不存在时返回 0。

## 行为示例

```java
int[] indices = Solution.twoSum(new int[]{2, 7, 11, 15}, 9); // [0, 1]
Solution.isAnagram("anagram", "nagaram");                     // true
Solution.lengthOfLongestSubstring("pwwkew");                 // 3，子串 "wke"
Solution.minSubArrayLen(7, new int[]{2, 3, 1, 2, 4, 3});      // 2，子数组 [4, 3]
```

## 边界与约定

- `twoSum` 的数组可能包含负数和重复值，但保证有且只有一组答案。
- `minSubArrayLen` 的数组元素为正数；如果 `nums` 为空或目标大于所有元素之和，返回 0。
- 滑动窗口移动左边界时，必须同步更新窗口内的状态。

## 本地验证

在 `practice/java/hash-window-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- `twoSum` 遍历时先查询“目标值减去当前值”是否已经出现，再把当前值放进映射。
- 字符频次可以用 `HashMap<Character, Integer>` 或长度为 128 的计数数组。
- 最长无重复子串的窗口内始终没有重复字符；右边界加入字符后，左边界跳到该字符上一次出现位置的下一位。
- 最短子数组在窗口和满足条件时尝试收缩左边界，并更新最短长度。

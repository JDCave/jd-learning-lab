# strings-bit-math-01：KMP、回文、位运算与数学

**层级：80% Extension（80% 扩展）**

## 目标

练习一种线性字符串匹配方法、回文扩展、字符串转整数、异或、筛法和字符串大数乘法。完成后应能说明溢出、索引和进位边界。

## 需要实现

打开 `practice/java/strings-bit-math-01/src/Solution.java`：

1. `strStr(String haystack, String needle)`
   返回 `needle` 在 `haystack` 中第一次出现的下标；不存在返回 -1。`needle` 为空时返回 0。
2. `longestPalindrome(String s)`
   返回 `s` 中最长的回文子串。存在多个同长度答案时返回任意一个。
3. `myAtoi(String s)`
   把字符串转换为 32 位有符号整数：跳过前导空格，处理可选正负号，读取连续数字，遇到第一个非数字停止。结果小于 `Integer.MIN_VALUE` 返回 `Integer.MIN_VALUE`，大于 `Integer.MAX_VALUE` 返回 `Integer.MAX_VALUE`。
4. `singleNumber(int[] nums)`
   数组中只有一个元素出现一次，其余元素都出现两次，返回只出现一次的元素。
5. `countPrimes(int n)`
   返回严格小于 n 的质数数量。
6. `multiply(String num1, String num2)`
   返回两个非负整数字符串的乘积，结果也不能有前导零（除非结果为 0）。

## 行为示例

```java
Solution.strStr("sadbutsad", "sad"); // 0
Solution.longestPalindrome("babad"); // "bab" 或 "aba"
Solution.myAtoi("   -42");           // -42
Solution.singleNumber(new int[]{4, 1, 2, 1, 2}); // 4
Solution.countPrimes(10);            // 4
Solution.multiply("123", "456");     // "56088"
```

## 边界与约定

- `strStr` 的 needle 为空时返回 0；needle 长于 haystack 时返回 -1。
- `longestPalindrome` 的空字符串返回空字符串；单字符返回该字符。
- `myAtoi` 的字符串可能只有空格、只有符号，或数字后面跟着其他字符。
- `singleNumber` 的数组至少有一个元素。
- `countPrimes` 的 n 可能小于等于 2。
- `multiply` 的输入可能为 `"0"`，结果不能出现 `"000"` 这样的前导零。

## 本地验证

在 `practice/java/strings-bit-math-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- KMP 先构造模式串的前缀函数，匹配失败时只回退模式串下标。
- 回文可以用中心扩展：分别以每个字符和每对相邻字符为中心向两边扩展。
- `myAtoi` 在累加新数字前检查溢出，最后再应用正负号。
- 异或满足结合律，两个相同数异或为 0，所有数异或后只剩出现一次的数。
- 筛法初始化布尔数组，外层到 `i * i < n`，从 `i * i` 开始标记倍数。
- 大数乘法用数组保存每一位乘积，处理进位后去掉前导零。

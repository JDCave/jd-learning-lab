# 数据结构与算法练习工作区

本目录按语言分开存放可编辑代码和本地公开测试。当前版本提供 Java：

```text
practice/
└─ java/
   └─ <exercise-id>/
      ├─ README.md
      ├─ src/Solution.java
      └─ tests/TestMain.java
```

后续增加 Python 实战时，可以在同一目录下新增 `python/`，章节内容不需要复制一套：

```text
practice/
├─ java/...
└─ python/...   # 预留
```

## 运行一个 Java 练习

进入对应练习目录，例如：

```bash
cd practice/java/linear-01
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

初始 `src/Solution.java` 是未实现版本，测试失败属于预期结果。完成实现后重新运行同一个命令。

## 层级

- **20% Core**：`linear-01`、`hash-window-01`、`tree-graph-01`、`sort-search-01`、`greedy-dp-01` 和综合任务 `mvp-study-planner`。
- **80% Extension**：各核心章节 `extensions/` 下的扩展练习。核心练习尚未完成时，平台不开放扩展练习的官方验证。

公开测试用于本地编译和调试；平台官方验证会从练习的内容目录读取可信测试，并用你编辑后的 `src/` 重新验证。两套测试的职责不同，不要把修改公开测试当作完成任务。

## Java 版本

本练习使用 JDK 标准库，不依赖 Maven、Gradle 或外部库。命令行示例使用 `--release 17`；更高版本的 JDK 也可以编译。需要 `javac` 和 `java` 在 `PATH` 中。

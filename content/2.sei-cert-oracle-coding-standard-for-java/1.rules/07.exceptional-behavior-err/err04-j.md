---
title: "ERR04-J. finally ブロックの処理を途中で終了しない"
description: ""
legacy: true
lastUpdatedDate: "2012-01-19"
tags:
  - android-applicable
  - draft
  - err
  - analyzable
  - rule
---

`finally`ブロックの中では、`return`, `break`, `continue`, `throw`文を決して使用してはならない。プログラムの実行が `finally`ブロックを持つ `try`ブロックに入ると、`try` ブロック(や対応する`catch`ブロック)の処理が完了するかしないかに関わらず、`finally`ブロックは必ず実行される。`finally` ブロックの処理を途中で終了させる文は、`try` ブロックの処理も中断させてしまう。そのため、`try`ブロックや`catch`ブロックからスローされる例外を抑制してしまう。\[[JLS 2005](http://java.sun.com/docs/books/jls/third_edition/html/statements.html#14.20.2)]

## 違反コード

以下の違反コードでは、`return`文が存在するため、`finally`ブロックの処理が途中で終了してしまう。

::code-block{quality="bad"}
``` java
class TryFinally {
  private static boolean doLogic() {
    try {
      throw new IllegalStateException();
    } finally {
      System.out.println("logic done");
      return true;
    }
  }
}
```
::

`return`文によって`finally`ブロックの処理が終了しているため、`IllegalStateException`例外の発生が抑制されている。

## 適合コード

以下の解決法では、`finally` ブロックから `return` 文を取り除いている。

::code-block{quality="good"}
``` java
class TryFinally {
  private static boolean doLogic() {
    try {
      throw new IllegalStateException();
    } finally {
      System.out.println("logic done");
    }
    // return 文はここに書くこと。ただし、条件に応じて例外がスローされる
    // 場合のみ。
  }
}
```
::

## 例外

**ERR04-EX0:** `finally`ブロック内で完結する制御フロー文を書くことは構わない。

たとえば、以下のコードはこのルールの違反には当たらない。`break`文は`while`ループを終了させはするが、`finally`ブロックは終了させていないからである。

::code-block{quality="good"}
``` java
class TryFinally {
  private static boolean doLogic() {
    try {
      throw new IllegalStateException();
    } finally {
      int c;
      try {
        while ((c = input.read()) != -1) {
          if (c > 128) {
            break;
          }
        }
      } catch (IOException x) {
        // ハンドラへ処理を移す
      }
      System.out.println("logic done");
    }
    // return 文はここに書くこと。ただし、条件に応じて例外がスローされる場合のみ。
  }
}
```
::

## リスク評価

`finally`ブロックの処理を途中で終了すると、`try`ブロックや`catch`ブロックの外にスローされるべき例外がスローされなくなってしまう。

| ルール | 深刻度 | 可能性 | 修正コスト | 可能性 | レベル |
| --- | --- | --- | --- | --- | --- |
| ERR04-J | 低 | 中 | 中 | **P4** | **L3** |

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-459](http://cwe.mitre.org/data/definitions/459.html). Incomplete cleanup |
|  | [CWE-584](http://cwe.mitre.org/data/definitions/584.html). Return inside finally block |

## 参考文献

|  |  |
| --- | --- |
| \[Bloch 2005] | Puzzle 36. Indecision |
| \[Chess 2007] | 8.2, Managing Exceptions, The Vanishing Exception |
| \[JLS 2005] | [§14.20.2, Execution of try-catch-finally](http://java.sun.com/docs/books/jls/third_edition/html/statements.html#14.20.2) |

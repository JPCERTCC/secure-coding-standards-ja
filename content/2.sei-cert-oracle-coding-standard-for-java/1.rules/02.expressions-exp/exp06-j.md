---
title: "EXP06-J. アサーションを行う式で副作用を発生させない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-implementation-detail-java
  - android
  - exp
  - analyzable
  - rule
---

`assert`文はコードに診断テストを組み込むための便利な機能である。`assert`文は実行時の設定に従って動作する。有効にすると引数の式を評価し、評価結果が`false`の場合は`AssertionError`を投げる。無効にすると`assert`文は何もしない、つまりアサーションを行う式に起因する副作用は発生しない。したがって、標準の`assert`文で使用する式は副作用を発生させてはならない。

## 違反コード

以下の違反コード例では、アサーションの中でリストからすべての`null`を削除しようとしている。しかし、アサーションが無効にされると、`boolean`式は評価されなくなる。

::code-block{quality="bad"}
``` java
private ArrayList<String> names;

void process(int index) {
  assert names.remove(null); // 副作用
  // ...
}
```
::

## 適合コード

アサーションの中で副作用が発生する可能性を避けるためには、`boolean`式をアサーションとは別の式にするとよい。

::code-block{quality="good"}
``` java
private ArrayList<String> names;

void process(int index) {
  boolean nullsRemoved = names.remove(null);
  assert nullsRemoved; // 副作用はない
  // ...
}
```
::

## リスク評価

アサーションに副作用が存在すると、プログラムの動作がアサーションが有効であるか無効であるかに依存してしまう。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| EXP06-J | 低 | 低 | 可 | 可 | **P3** | **L3** |

### 自動検出

副作用の発生がローカルなスコープから見えるアサート式を検出するのは容易である。場合によっては、どのメソッドが副作用を持たないかをプログラマがツールに知らせてやる必要がある。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.STRUCT.SE.ASSERT** | Assertion contains side effects |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.EXP06.EASE** | Expressions used in assertions must not produce side effects |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.38 | **[V6055](https://pvs-studio.com/en/docs/warnings/v6055/)** | <br /> |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S3346](https://rules.sonarsource.com/java/RSPEC-3346)** | **[Expressions used in "assert" should not produce side effects](https://rules.sonarsource.com/java/RSPEC-3346)** |

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [PRE31-C. 安全でないマクロの引数では副作用を避ける](/sei-cert-c-coding-standard/rules/preprocessor-pre/pre31-c) |

## 実装の詳細 (Android)

`assert`文はDalvik VMでサポートされているが、デフォルトの設定では無視される。`adb shell setprop debug.assert 1`を実行するか、コマンドライン引数で`--enable-assert`をDalvik VMに渡すことで、`debug.assert`システムプロパティが設定され、アサーションを有効にできる。

## 参考文献

|  |  |
| --- | --- |
| \[[Java Tutorials](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JavaTutorials)] | [Programming With Assertions](http://java.sun.com/j2se/1.4.2/docs/guide/lang/assert.html) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [IDS17-J. Prevent XML External Entity Attacks](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part12.html) LiveLesson |

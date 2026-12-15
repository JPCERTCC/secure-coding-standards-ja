---
title: "NUM02-J. 除算と剰余演算でゼロ除算エラーを起こさない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-applicable
  - android
  - num
  - rule
  - dos-enable
---

整数に対する除算と剰余演算ではゼロ除算エラーが発生する可能性がある。そのため、整数に対する除算と剰余演算を行う前に、除数がゼロでないかをチェックする必要がある。浮動小数点数に対する除算と剰余演算は、このルールの対象ではない。

## 違反コード (除算)

除算演算子 `/` の結果は第1オペランドを第2オペランドで割った商となる。除算ではゼロ除算エラーが発生する可能性がある。また、2の補数表現の符号付き整数型の除算において、被除数が符号付き整数型の最小値 (負の値) で、除数が `−1` の場合、オーバーフローが発生する (「[NUM00-J. 整数オーバーフローを検出あるいは防止する](/sei-cert-oracle-coding-standard-for-java/rules/numeric-types-and-operations-num/num00-j)」を参照)。以下の違反コード例では、符号付きオペランド `num1` と `num2` の除算時にゼロ除算エラーが発生する可能性がある。

::code-block{quality="bad"}
``` java
long num1, num2, result;

/* num1 と num2 を初期化 */

result = num1 / num2;
```
::

## 適合コード (除算)

以下の適合コードでは、ゼロ除算エラーが発生しないよう、第2オペランドを検査している。

::code-block{quality="good"}
``` java
long num1, num2, result;

/* num1 と num2 を初期化 */

if (num2 == 0) {
  // エラー処理
} else {
  result = num1 / num2;
}
```
::

## 違反コード (剰余演算)

剰余演算子 `%` は、2つの整数型オペランドによる除算の剰余を計算する。以下の違反コード例では、符号付きオペランド `num1` と `num2` による剰余演算でゼロ除算エラーが発生する可能性がある。

::code-block{quality="bad"}
``` java
long num1, num2, result;

/* num1 と num2 を初期化 */

result = num1 % num2;
```
::

## 適合コード (剰余演算)

以下の適合コードでは、ゼロ除算エラーが発生しないよう、第2オペランドを検査している。

::code-block{quality="good"}
``` java
long num1, num2, result;

/* num1 と num2 を初期化 */

if (num2 == 0) {
  // エラー処理
} else {
  result = num1 % num2;
}
```
::

## リスク評価

ゼロ除算エラーはプログラムの異常終了やサービス運用妨害 (DoS) につながる可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM02-J | 低 | 高 | 不可 | 可 | **P6** | **L2** |

## 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Coverity](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/coverity/) | 7.5 | **DIVIDE_BY_ZERO** | Implemented |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.NUM02.ZERO** | Avoid division by zero |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.38 | **[V6020](https://pvs-studio.com/en/docs/warnings/v6020/)** | <br /> |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S3518](https://rules.sonarsource.com/java/RSPEC-3518)** | [Zero should not be a possible denominator](https://rules.sonarsource.com/java/RSPEC-3518) |

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [INT33-C. 除算および剰余演算がゼロ除算エラーを引き起こさないことを保証する ](/sei-cert-c-coding-standard/rules/integers-int/int33-c) |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-369](http://cwe.mitre.org/data/definitions/369.html), Divide by Zero |

## 参考文献

|  |  |
| --- | --- |
| \[[ISO/IEC 9899:1999](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-ISO/IEC9899-1999)] | Subclause 6.5.5, "Multiplicative Operators" |
| \[[Seacord 05](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord05)] | Chapter 5, "Integers" |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [NUM02-J. Ensure that division and modulo operations do not result in divide-by-zero errors](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part22.html) LiveLesson |
| \[[Warren 02](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Warren02)] | Chapter 2, "Basics" |

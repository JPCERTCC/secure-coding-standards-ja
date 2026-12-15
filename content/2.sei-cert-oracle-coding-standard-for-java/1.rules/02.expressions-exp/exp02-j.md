---
title: "EXP02-J. 2つの配列の比較に Object.equals() メソッドを使わない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-applicable
  - android
  - exp
  - analyzable
  - rule
---

Javaでは、配列はオブジェクトであり、`Object.equals()` などのオブジェクトのメソッドをサポートしている。しかし、配列は `Object` が提供するメソッド以上のものはサポートしていない。したがって、配列に対して `Object.equals()` を使用すると、配列の「参照」のみが比較され、その「中身」は比較されない。2つの配列の中身を比較したいプログラマは、`static` な2引数の `Arrays.equals()` メソッドを使わなくてはならない。このメソッドは、両方の配列が同じ数の要素を含み、すべての対応する要素のペアが `Object.equals()` で等しい場合、2つの配列を等しいと見なす。言い換えれば、2つの配列は同じ順序で同じ要素を含む場合に等しくなる。参照等価性をチェックしたいなら、参照等価演算子 `==` と `!=` を使うこと。

`Object.equals()` による2つの配列の比較は中身の等価性と誤解されることが多く、参照等価演算子を使うというより良い代替手段があるため、2つの配列の比較に `Object.equals()` メソッドを使用することは認められない。

## 違反コード

以下の違反コード例は、2つの配列の比較に `Object.equals()` メソッドを使っている。

::code-block{quality="bad"}
``` java
int[] arr1 = new int[20]; // 0 で初期化
int[] arr2 = new int[20]; // 0 で初期化
System.out.println(arr1.equals(arr2)); // false を出力
```
::

## 適合コード

以下の適合コードでは、2つの配列の中身の比較に、2引数の `Arrays.equals()` メソッドを使っている。

::code-block{quality="good"}
``` java
int[] arr1 = new int[20]; // 0 で初期化
int[] arr2 = new int[20]; // 0 で初期化
System.out.println(Arrays.equals(arr1, arr2)); // true を出力
```
::

## 適合コード

以下の適合コードでは、配列の参照の比較に、参照等価演算子 `==` を使っている。

::code-block{quality="good"}
``` java
int[] arr1 = new int[20]; // 0 で初期化
int[] arr2 = new int[20]; // 0 で初期化
System.out.println(arr1 == arr2); // false を出力
```
::

## リスク評価

配列の中身の比較に `equals()` メソッドや関係演算子を使うと、間違った結果が得られ、脆弱性につながる可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| EXP02-J | 低 | 高 | 可 | 可 | **P9** | **L2** |

### 自動検出

静的解析で `Object.equals()` の使用を検出するのは容易である。しかし、メソッドが呼び出される対象のクラスを静的に解決できない場合もある。したがって、`Object.equals()` が配列型に対して呼び出されるときに、常にそれを判断できるわけではない。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.COMPARE.EQ**<br />**JAVA.COMPARE.EQARRAY** | Should use equals() Instead of ==<br />equals on Array |
| [Coverity](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/coverity/) | 7.5 | **BAD_EQ**<br />**FB.EQ_ABSTRACT_SELF**<br />**FB.EQ_ALWAYS_FALSE**<br />**FB.EQ_ALWAYS_TRUE**<br />**FB.EQ_CHECK_FOR_OPERAND_NOT\_ COMPATIBLE_WITH_THIS**<br />**FB.EQ_COMPARETO_USE_OBJECT\_ EQUALS**<br />**FB.EQ_COMPARING_CLASS_NAMES**<br />**FB.EQ_DOESNT_OVERRIDE_EQUALS**<br />**FB.EQ_DONT_DEFINE_EQUALS\_ FOR_ENUM**<br />**FB.EQ_GETCLASS_AND_CLASS\_ CONSTANT**<br />**FB.EQ_OTHER_NO_OBJECT**<br />**FB.EQ_OTHER_USE_OBJECT**<br />**FB.EQ_OVERRIDING_EQUALS\_ NOT_SYMMETRIC**<br />**FB.EQ_SELF_NO_OBJECT**<br />**FB.EQ_SELF_USE_OBJECT**<br />**FB.EQ_UNUSUAL** | Implemented |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **JD.EQ.ARR** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.EXP02.UEIC** | Do not use '==' or '!=' to compare objects |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S2159](https://rules.sonarsource.com/java/RSPEC-2159)** | **[Silly equality checks should not be made](https://rules.sonarsource.com/java/RSPEC-2159)** |

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-595](http://cwe.mitre.org/data/definitions/595.html), Comparison of Object References Instead of Object Contents |

## 参考文献

|  |  |
| --- | --- |
| \[[API 2006](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-API06)] | [Class `Arrays`](http://download.oracle.com/javase/6/docs/api/java/util/Arrays.html) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [EXP02-J. Do not use the Object.equals () method to compare two arrays](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part16.html) LiveLesson |

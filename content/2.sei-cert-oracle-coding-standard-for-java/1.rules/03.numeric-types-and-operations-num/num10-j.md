---
title: "NUM10-J. 浮動小数点数リテラルから BigDecimal クラスのオブジェクトを生成しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-applicable
  - android
  - num
  - analyzable
  - rule
---

10進数で表記された浮動小数点数リテラルは、IEEE 754浮動小数点数として、必ずしも正確に表現できるとは限らない。したがって、許容できない精度の欠損が発生するならば、コンストラクタ`BigDecimal(double val)`の引数に浮動小数点数リテラルを渡してはならない。

## 違反コード

以下の違反コード例では、`double`型の値を`BigDecimal`クラスのコンストラクタに渡している。`0.1`という十進小数リテラルは`double`型として正確に表現することはできないため、構築される`BigDecimal`オブジェクトの精度にも影響している。

::code-block{quality="bad"}
``` java
// FP-strict モードで
// 0.1000000000000000055511151231257827021181583404541015625 を出力する
System.out.println(new BigDecimal(0.1));
```
::

## 適合コード

以下の適合コードでは、十進小数リテラルを`String`として渡しており、`BigDecimal(String val)`コンストラクタが呼び出され、精度が保たれる。

::code-block{quality="good"}
``` java
// FP-strict モードで
// 0.1 を出力する
System.out.println(new BigDecimal("0.1"));
```
::

## リスク評価

`BigDecimal(double val)`コンストラクタを浮動小数点数リテラルを使って呼び出すと、精度の欠損を招く可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| NUM10-J | 低 | 中 | 可 | 可 | **P6** | **L2** |

### 自動検出

自動検出は容易である。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **JAVA.BIGDEC.FLOAT** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.NUM10.BBDCC** | Do not pass floating point values to the 'BigDecimal' constructor |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.38 | **[V6068](https://pvs-studio.com/en/docs/warnings/v6068/)** | <br /> |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S2111](https://rules.sonarsource.com/java/RSPEC-2111)** | ["BigDecimal(double)" should not be used](https://rules.sonarsource.com/java/RSPEC-2111) |

## 参考文献

|  |  |
| --- | --- |
| \[[JLS 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-JLS15)] | <br /> |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [NUM10-J. Do not construct BigDecimal objects from floating-point literals](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part29.html) LiveLesson |

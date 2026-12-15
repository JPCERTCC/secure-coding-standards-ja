---
title: "EXP00-J. メソッドの返り値を無視しない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-applicable
  - android
  - exp
  - cwe-754
  - analyzable
  - rule
---

メソッドは、処理の失敗や成功を通知したりローカルオブジェクトやフィールドを更新するために、値を返すことができる。メソッドの返り値が無視されたり、呼出し元が適切な処理を行わない場合には、セキュリティ上のリスクが生じる。よって、プログラムはメソッドの返り値を無視してはならない。

ゲッターメソッドがその動作に基づいて命名されている場合、プログラマは、返り値があることに気がつかないかもしれない。たとえば、`ProcessBuilder.redirectErrorStream()` メソッドの唯一の目的は、`ProcessBuilder` が標準エラーと標準出力のマージに成功したかどうかを返り値によって報告することである。標準エラーのリダイレクトを実際に行うメソッドは、オーバーロードされた引数1つの `ProcessBuilder.redirectErrorStream(boolean)` メソッドである。

## 違反コード (ファイル削除)

以下の違反コード例はファイルを削除しようとしているが、削除に成功したかどうかをチェックしていない。

::code-block{quality="bad"}
``` java
public void deleteFile(){

  File someFile = new File("someFileName.txt");
  // someFile を使った処理
  someFile.delete();

}
```
::

## 適合コード

以下の適合コードは、`delete()` メソッドが返す `Boolean` 値をチェックし、エラーに対処している。

::code-block{quality="good"}
``` java
public void deleteFile(){

  File someFile = new File("someFileName.txt");
  // someFile を使った処理
  if (!someFile.delete()) {
    // ファイル削除に失敗したときの処理
  }

}
```
::

## 違反コード (文字列の置換)

以下の違反コードは、`String.replace()` メソッドの返り値を無視しており、元の文字列の更新に失敗している。`String` オブジェクトは不変(immutable)であるため、`String.replace()` メソッドは `String` の状態を変更することができない。そのため、変更を加えた文字列を含む新しい `String` オブジェクトへの参照を返り値として返す。

::code-block{quality="bad"}
``` java
public class Replace {
  public static void main(String[] args) {
    String original = "insecure";
    original.replace('i', '9');
    System.out.println(original);
  }
}
```
::

不変オブジェクトのメソッドの返り値を適切に処理することは特に重要である。可変(mutable)オブジェクトのメソッドの多くはオブジェクトの内部状態を変更しつつ動作するが、不変オブジェクトのメソッドはオブジェクト(の内部状態)を変更できないので、多くの場合、元のオブジェクトをそのままにして、変更を加えたオブジェクトへの参照を新たに生成して返す。

## 適合コード

以下の適合コードでは `String` オブジェクト `original` を `String.replace()` メソッドの返り値を使って適切に更新している。

::code-block{quality="good"}
``` java
public class Replace {
  public static void main(String[] args) {
    String original = "insecure";
    original = original.replace('i', '9');
    System.out.println(original);
  }
}
```
::

## リスク評価

メソッドの返り値を無視するとプログラムの予期せぬ動作につながる可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| EXP00-J | 中 | 中 | 可 | 不可 | **P8** | **L2** |

## 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.NULL.RET.UNCHECKED**<br />**JAVA.FUNCS.IRV** | Call Might Return Null (Java)<br />Ignored Return Value (Java) |
| [Coverity](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/coverity/) | 7.5 | **CHECKED_RETURN** | Implemented |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **RI.IGNOREDCALL<br />RR.IGNORED** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.EXP00.NASSIG<br />CERT.EXP00.AECB<br />** | Ensure method and constructor return values are used<br />Avoid "try", "catch" and "finally" blocks with empty bodies |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.38 | **[V6010](https://pvs-studio.com/en/docs/warnings/v6010/), [V6101](https://pvs-studio.com/en/docs/warnings/v6101/)** | <br /> |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S2201](https://rules.sonarsource.com/java/RSPEC-2201)** **[S899](https://rules.sonarsource.com/java/RSPEC-899)** | [Return values from functions without side effects should not be ignored](https://rules.sonarsource.com/java/RSPEC-2201) [Return values should not be ignored when they contain the operation status code](https://rules.sonarsource.com/java/RSPEC-899) |
| [SpotBugs](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/spotbugs/) | 4.6.0 | **RV_RETURN_VALUE_IGNORED**<br />**RV_RETURN_VALUE_IGNORED_INFERRED**<br />**RV_RETURN_VALUE_IGNORED_NO_SIDE_EFFECT**<br />**RV_RETURN_VALUE_IGNORED_BAD_PRACTICE**<br />**RV_RETURN_VALUE_OF_PUTIFABSENT_IGNORED**<br />**RR_NOT_CHECKED**<br />**SR_NOT_CHECKED** | Implemented |

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [EXP12-C. 関数の返り値を無視しない](/sei-cert-c-coding-standard/recommendations/expressions-exp/exp12-c) |
| [SEI CERT C++ Coding Standard](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/) | [VOID EXP12-CPP. Do not ignore values returned by functions or methods](https://cmu-sei.github.io/secure-coding-standards/sei-cert-cpp-coding-standard/the-void/void-3-recommendations/void-rec-02-expressions-exp/void-exp12-cpp-do-not-ignore-values-returned-by-functions-or-methods/) |
| [ISO/IEC TR 24772:2010](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-ISO/IECTR24772-2010) | Passing Parameters and Return Values \[CSJ] |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-252](http://cwe.mitre.org/data/definitions/252.html), Unchecked Return Value |

## 参考文献

|  |  |
| --- | --- |
| \[[API 2006](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-API06)] | method [`delete()`](http://java.sun.com/javase/6/docs/api/java/io/File.html#delete())<br />method [`replace()`](http://java.sun.com/javase/6/docs/api/java/lang/String.html#replace%28char,%20char%29) |
| \[[Green 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Green08)] | [`String.replace`](http://mindprod.com/jgloss/gotchas.html) |
| \[[Pugh 2009](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Pugh09)] | Misusing `putIfAbsent` |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [EXP00-J. Do not ignore values returned by methods](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part14.html) LiveLesson |

---
title: "EXP01-J. オブジェクトが必要な場面で null を使わない"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-implementation-detail-java
  - rule
  - android
  - exp
  - cwe-754
  - analyzable
  - dos-enable
---

オブジェクトが必要とされるどの場面でも、`null` 値を使わない。これは以下の例を含む。

- `null` オブジェクトのインスタンスメソッドを呼び出す
- `null` オブジェクトのフィールドを取得または変更する
- `null` を配列のように扱って長さを取得する
- `null` を配列のように扱って要素を取得または変更する
- `null` を `Throwable` の値のように扱ってスローする

オブジェクトが必要な場面で `null` を使うと、`NullPointerException` がスローされ、プログラムやスレッドの実行が中断される。このコーディングスタンダードに準拠したコードは、「[ERR08-J. NullPointerException およびその親クラスの例外をキャッチしない](/sei-cert-oracle-coding-standard-for-java/rules/exceptional-behavior-err/err08-j)」にしたがって `NullPointerException` をキャッチしないため、結果として終了する。

## 違反コード

以下の違反コード例は Reasoning によって最初に発見された Tomcat version 4.1.24 のバグを示している\[[Reasoning 2003](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Reasoning03)]。`cardinality()` メソッドは、`col` コレクションのなかに現れる `obj` オブジェクトの出現回数を返すように設計されたメソッドである。`cardinality()` メソッドの正しい使い道の一つは、コレクションのなかにあるオブジェクトのいくつが `null` であるのかを調べることである。しかし、コレクションに含まれるメンバをチェックするには、式 `obj.equals(elt)` を使うことになるので、`obj` が `null` であり `elt` が `null` でない場合に null ポインタ参照が必ず発生する。

::code-block{quality="bad"}
``` java
public static int cardinality(Object obj, final Collection<?> col) {
  int count = 0;
  if (col == null) {
    return count;
  }
  Iterator<?> it = col.iterator();
  while (it.hasNext()) {
    Object elt = it.next();
    if ((null == obj && null == elt) || obj.equals(elt)) {  // null ポインタ参照
      count++;
    }
  }
  return count;
}
```
::

## 適合コード

以下の適合コードでは、明示的なチェックを追加して null ポインタ参照を排除している。

::code-block{quality="good"}
``` java
public static int cardinality(Object obj, final Collection col) {
  int count = 0;
  if (col == null) {
    return count;
  }
  Iterator it = col.iterator();
  while (it.hasNext()) {
    Object elt = it.next();
    if ((null == obj && null == elt) ||
        (null != obj && obj.equals(elt))) {
      count++;
    }
  }
  return count;
}
```
::

## 違反コード

以下の違反コード例は、指定された `String` 引数が有効な名前（1つ以上のスペースで区切られた、大文字から始まる2つの単語）なら `true` を返す、`isProperName()` メソッドを定義している。

::code-block{quality="bad"}
``` java
public boolean isProperName(String s) {
  String names[] = s.split(" ");
  if (names.length != 2) {
    return false;
  }
  return (isCapitalized(names[0]) && isCapitalized(names[1]));
}
```
::

`isProperName()` メソッドは、`null` を引数として呼び出されると null ポインタ参照を発生させるため、このルールに違反している。

## 適合コード（ラッパーメソッド）

以下の適合コードでは、`isProperName()` メソッドの実装は違反コードと同じだが、クラス内の1か所からしか呼び出されない `private` メソッドになっている。

::code-block{quality="good"}
``` java
public class Foo {
  private boolean isProperName(String s) {
    String names[] = s.split(" ");
    if (names.length != 2) {
      return false;
    }
    return (isCapitalized(names[0]) && isCapitalized(names[1]));
  }

  public boolean testString(String s) {
    if (s == null) return false;
    else return isProperName(s);
  }
}
```
::

`isProperName()` が有効な文字列参照についてのみ呼び出されることを、`testString()` メソッドが保証している。結果として、`isProperName()` メソッドが `public` だと違反になるにもかかわらず、このクラスはこのルールに適合している。このような保証を使うと、null ポインタ参照を排除できる。

## 適合コード（Optional 型）

以下の適合コードでは、`null` になりうる `String` オブジェクトの代わりに `Optional String` を使っている。`Optional` クラス（<code>[java.util.Optional](http://docs.oracle.com/javase/8/docs/api/java/util/Optional.html)</code> \[[API 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-API14)]）は Java 8 で導入され、null ポインタ参照を軽減するために使える。

::code-block{quality="good"}
``` java
public boolean isProperName(Optional<String> os) {
  String names[] = os.orElse("").split(" ");
  return (names.length != 2) ? false :
         (isCapitalized(names[0]) && isCapitalized(names[1]));
}
```
::

`Optional` クラスのメソッドを使うと、プログラムを短く直感的にできる。\[[Urma 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Urma14)]

## 例外

**EXP01-J-EX0:** `throws` 節かメソッドコメントで `NullPointerException` をスローする（可能性がある）ことを文書化している場合、有効なオブジェクト参照であることの保証なしにオブジェクト型の引数を参照できる。ただし、この例外は控えめに使うべきである。

## リスク評価

null ポインタ参照はサービス運用妨害(denial-of-service)につながる可能性がある。マルチスレッドプログラムにおいては、null ポインタ参照はキャッシュコヒーレンシポリシー(cache coherency policies)に違反し、リソースリークを引き起こす可能性がある。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| EXP01-J | 低 | 高 | 不可 | 可 | **P6** | **L2** |

### 自動検出

null ポインタ参照はプログラムの実行フローに依存して発生する場合がある。ツールによる自動検出には限界があるため、人の手によるコード分析が必要となる場合もあるだろう\[[Hovemeyer 2007](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Hovemeyer07)]。メソッド引数に(この引数の値は null ではない、というような意味の)アノテーションをつけることで、検出ツールの処理を助け、人の手によるコード分析の必要性を減らすことができる。このようなアノテーションを行うことは強く推奨される。

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [The Checker Framework](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/the-checker-framework/) | 2.1.3 | **Nullness Checker<br />** Initialization Checker<br />Map Key Checker | Null pointer errors (see Chapter 3)<br />Ensure all fields are set in the constructor (see Chapter 3.8)<br />Track which values are keys in a map (see Chapter 4) |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.DEEPNULL.PARAM.EACTUAL<br />JAVA.DEEPNULL.EFIELD<br />JAVA.DEEPNULL.FIELD<br />JAVA.NULL.PARAM.ACTUAL<br />JAVA.NULL.DEREF<br />JAVA.DEEPNULL.DEREF<br />JAVA.DEEPNULL.RET.EMETH<br />JAVA.DEEPNULL.RET.METH<br />JAVA.NULL.RET.ARRAY<br />JAVA.NULL.RET.BOOL<br />JAVA.NULL.RET.OPT<br />JAVA.STRUCT.UPD<br />JAVA.STRUCT.DUPD<br />JAVA.STRUCT.UPED<br />JAVA.DEEPNULL.PARAM.ACTUAL** | Actual Parameter Element may be null<br />Field Element may be null (deep)<br />Field may be null (deep)<br />Null Parameter Dereference<br />Null Pointer Dereference<br />Null Pointer Dereference (deep)<br />Return Value may Contain null Element<br />Return Value may be null<br />Return null Array<br />Return null Boolean<br />Return null Optional<br />Unchecked Parameter Dereference<br />Unchecked Parameter Dereference (deep)<br />Unchecked Parameter Element Dereference (deep)<br />null Passed to Method (deep) |
| [Coverity](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/coverity/) | v7.5<br /> | **FORWARD_NULL<br />NULL_RETURNS<br />REVERSE_INULL<br />FB.BC_NULL_INSTANCEOF<br />FB.NP_ALWAYS_NULL<br />FB.NP_ALWAYS_NULL_EXCEPTION<br />FB.NP_ARGUMENT_MIGHT_BE_NULL<br />FB.NP_BOOLEAN_RETURN_NULL<br />FB.NP_CLONE_COULD_RETURN_NULL<br />FB.NP_CLOSING_NULL<br />FB.NP_DEREFERENCE_OF\_ READLINE_VALUE<br />FB.NP_DOES_NOT_HANDLE_NULL<br />FB.NP_EQUALS_SHOULD_HANDLE\_ NULL_ARGUMENT<br />FB.NP_FIELD_NOT_INITIALIZED\_ IN_CONSTRUCTOR<br />FB.NP_GUARANTEED_DEREF<br />FB.NP_GUARANTEED_DEREF_ON\_ EXCEPTION_PATH<br />FB.NP_IMMEDIATE_DEREFERENCE\_ OF_READLINE<br />FB.NP_LOAD_OF_KNOWN_NULL\_ VALUE<br />FB.NP_NONNULL_FIELD_NOT\_ INITIALIZED_IN_CONSTRUCTOR<br />FB.NP_NONNULL_PARAM_VIOLATION<br />FB.NP_NONNULL_RETURN_VIOLATION<br />FB.NP_NULL_INSTANCEOF<br />FB.NP_NULL_ON_SOME_PATH<br />FB.NP_NULL_ON_SOME_PATH\_ EXCEPTION<br />FB.NP_NULL_ON_SOME_PATH\_ FROM_RETURN_VALUE<br />FB.NP_NULL_ON_SOME_PATH\_ MIGHT_BE_INFEASIBLE<br />FB.NP_NULL_PARAM_DEREF<br />FB.NP_NULL_PARAM_DEREF_ALL\_ TARGETS_DANGEROUS<br />FB.NP_NULL_PARAM_DEREF\_ NONVIRTUAL<br />FB.NP_PARAMETER_MUST_BE_NON - NULL_BUT_MARKED_AS_NULLABLE<br />FB.NP_STORE_INTO_NONNULL_FIELD<br />FB.NP_TOSTRING_COULD\_ RETURN_NULL<br />FB.NP_UNWRITTEN_FIELD<br />FB.NP_UNWRITTEN_PUBLIC_OR\_ PROTECTED_FIELD<br />FB.RCN_REDUNDANT_COMPARISON\_ OF_NULL_AND_NONNULL_VALUE<br />FB.RCN_REDUNDANT_COMPARISON\_ TWO_NULL_VALUES<br />FB.RCN_REDUNDANT_NULLCHECK\_ OF_NONNULL_VALUE<br />FB.RCN_REDUNDANT_NULLCHECK\_ OF_NULL_VALUE<br />FB.RCN_REDUNDANT_NULLCHECK\_ WOULD_HAVE_BEEN_A_NPE** | Implemented |
| [Fortify](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/fortify/) | V. 5.0 | **Missing_Check_against_Null<br />Null_Dereference<br />Redundant_Null_Check** | Implemented |
| [Findbugs](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/findbugs/) | V. 2.0 | **NP_DEREFERENCE_OF_READLINE_VALUE<br />NP_NULL_PARAM_DEREF<br />NP_TOSTRING_COULD_RETURN_NULL** | Implemented |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **NPE.COND<br />NPE.CONST<br />NPE.RET<br />NPE.RET.UTIL<br />NPE.STAT<br />REDUN.EQNULL** | <br /> |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.EXP01.NP<br />CERT.EXP01.NCMD** | Avoid NullPointerException<br />Ensure that dereferenced variables match variables which were previously checked for "null" |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/pvs-studio/) | 7.38 | **[V6008](https://pvs-studio.com/en/docs/warnings/v6008/), [V6073](https://pvs-studio.com/en/docs/warnings/v6073/), [V6093](https://pvs-studio.com/en/docs/warnings/v6093/)** | <br /> |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S2259](https://rules.sonarsource.com/java/RSPEC-2259)<br />** [S2225](https://rules.sonarsource.com/java/RSPEC-2225)<br />[S2447](https://rules.sonarsource.com/java/RSPEC-2447)<br />[S2637](https://rules.sonarsource.com/java/RSPEC-2637) | [Null pointers should not be dereferenced](https://rules.sonarsource.com/java/RSPEC-2259)<br />["toString()" and "clone()" methods should not return null](https://rules.sonarsource.com/java/RSPEC-2225)<br />[Null should not be returned from a "Boolean" method](https://rules.sonarsource.com/java/RSPEC-2447)<br />["@NonNull" values should not be set to null](https://rules.sonarsource.com/java/RSPEC-2637) |
| [SpotBugs](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/spotbugs/) | 4.6.0 | **NP_DEREFERENCE_OF_READLINE_VALUE**<br />**NP_IMMEDIATE_DEREFERENCE_OF_READLINE**<br />**NP_ALWAYS_NULL**<br />**NP_NULL_ON_SOME_PATH**<br />**NP_NULL_ON_SOME_PATH_EXCEPTION**<br />**NP_NULL_PARAM_DEREF**<br />**NP_NULL_PARAM_DEREF_NONVIRTUAL**<br />**NP_NULL_PARAM_DEREF_ALL_TARGETS_DANGEROUS**<br />**NP_TOSTRING_COULD_RETURN_NULL** | Implemented |

## 関連する脆弱性

JDK 1.6 の update 4 より前のバージョンにおける Java Web Start アプリケーションとアプレットには、セキュリティ上重大な問題を引き起こすバグが存在した。場合によっては、アプリケーションやアプレットがサーバとの間で HTTPS 接続を確立しようとすることで `NullPointerException` が発生した\[[SDN 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-SDN08)]。HTTPS によるセキュアな接続を確立できなかった結果、サービス運用妨害(denial-of-service)が発生した。クライアントはセキュアでない HTTP 接続による通信を一時的に行わざるを得なくなったのである。

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [EXP34-C. null ポインタを参照しない](/sei-cert-c-coding-standard/rules/expressions-exp/exp34-c) |
| [ISO/IEC TR 24772:2010](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-ISO/IECTR24772-2010) | Null Pointer Dereference \[XYH] |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-476,](http://cwe.mitre.org/data/definitions/476.html) NULL Pointer Dereference |

## 実装の詳細 (Android)

Android アプリは、携帯端末のメモリが限られているため `NullPointerException` に対してより敏感である。static メンバや `Activity` のメンバは、メモリが不足すると `null` になる可能性がある。

## 参考文献

|  |  |
| --- | --- |
| \[[API 2006](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-API06)] | [Method `doPrivileged()` ](http://java.sun.com/javase/6/docs/api/java/security/AccessController.html#doPrivileged(java.security.PrivilegedAction)) |
| \[[API 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-API14)] | [Class `java.util.Optional` ](http://docs.oracle.com/javase/8/docs/api/java/util/Optional.html) |
| \[[Hovemeyer 2007](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Hovemeyer07)] | <br /> |
| \[[Reasoning 2003](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Reasoning03)] | "Defect ID 00-0001"<br />"Null Pointer Dereference" |
| \[[SDN 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-SDN08)] | [Bug ID 6514454](http://bugs.sun.com/bugdatabase/view_bug.do?bug_id=6514454) |
| \[[ Seacord 2015 ](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [EXP01-J. Never dereference null pointers](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part15.html) LiveLesson |
| \[[Urma 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Urma14)] | [Tired of Null Pointer Exceptions? Consider Using Java SE 8's Optional!](http://www.oracle.com/technetwork/articles/java/java8-optional-2175753.html) |

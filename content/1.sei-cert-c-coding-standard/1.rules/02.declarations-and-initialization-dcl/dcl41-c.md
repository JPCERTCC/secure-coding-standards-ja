---
title: "DCL41-C. switch 文のなかでは最初の case 句より前で変数宣言しない"
description: ""
legacy: true
lastUpdatedDate: "2020-06-16"
tags:
  - ptc
  - android-applicable
  - rose-possible
  - not-for-cpp
  - rule
  - dcl
---

C 標準、6.8.4.2節、第4パラグラフには次のような規定がある\[[ISO/IEC 9899:2011](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-ISO-IEC9899-2011)]。

> switch 文は、制御式の値、スイッチ本体(switch body)と呼ばれる文の中の default ラベルの有無及び case ラベルの値に依存して、スイッチ本体、スイッチ本体の中の文又はスイッチ本体の次の文に制御を移す。

最初の case 文より前に変数の宣言と初期化を行い、case 文の内側でそれを使おうとした場合、変数の有効範囲は `switch` ブロックの内側になるが初期化が行われず、結果として変数の値は不定なままとなる。

## 違反コード

次の違反コード例では、`switch` 文の内側の最初の case ラベルより前に変数を宣言し実行文を記述している。

::code-block{quality="bad"}
``` c
#include <stdio.h>

extern void f(int i);

void func(int expr) {
  switch (expr) {
    int i = 4;
    f(i);
  case 0:
    i = 17;
    /* default ラベルのコードに実行が移る */
  default:
    printf("%d\n", i);
  }
}
```
::

### 処理系固有の詳細

先のコードを GCC 4.8.1 で実行した場合、変数 `i` は switch ブロック内で自動記憶域期間をもつように実体化されるが、初期化はされない。そのため、制御式 `expr` の値が 0 でない場合、`printf()` の呼出しは `i` の不定の値にアクセスすることになる。同様に、`f()` の呼出しは実行されない。

| `expr` の値 | `出力` |
| --- | --- |
| 0 | 17 |
| ゼロでない | 不定 |

## 適合コード

以下の適合コードでは、最初の case 句よりも前にあった文は、`switch` 文の前に記述されている。

::code-block{quality="good"}
``` c
#include <stdio.h>

extern void f(int i);

int func(int expr) {
  /*
   * switch ブロックの外にコードを移動
   * これにより文は実行される
   */
  int i = 4;
  f(i);

  switch (expr) {
    case 0:
      i = 17;
      /* default ラベルのコードに実行が移る */
    default:
      printf("%d\n", i);
  }
  return 0;
}
```
::

## リスク評価

`switch` ブロックの最初の case 文より前で条件式の使用や変数の初期化を行うと、プログラムの [予期せぬ動作](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-unexpectedbehavior)や[未定義の動作](/confluence/display/c/BB.+Definitions#BB.Definitions-undefinedbehavior)を引き起こす可能性がある。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| DCL41-C | 中 | 低 | 中 | **P4** | **L3** |

### 自動検出（最新の情報は[こちら](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/rules/declarations-and-initialization-dcl/dcl41-c/#DCL41-C.Donotdeclarevariablesinsideaswitchstatementbeforethefirstcaselabel-AutomatedDetection)）

|  |  |  |  |
| --- | --- | --- | --- |
| **ツール** | **バージョン** | **チェッカー** | **説明** |
| Astrée | 18.10 | **switch-skipped-code** | Fully checked |
| [Axivion Bauhaus Suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/axivion-bauhaus-suite/) | 6.9.0 | **CertC-DCL41** | 実装済み |
| [Clang](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/clang/) | 3.9 | `-Wsometimes-uninitialized` | <br /> |
| [Coverity](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/coverity/) | 2017.07 | **MISRA C 2004 Rule 15.0** **MISRA C 2012 Rule 16.1** | 実装済み |
| [LDRA tool suite](/confluence/display/c/LDRA) | 9.7.1 | **385 S** | 実装済み |
| [Parasoft C/C++test](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | 10.4.1 | **CERT_C-DCL41-a<br />** | A switch statement shall only contain switch labels and switch clauses, and no other code |
| [Polyspace Bug Finder](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/polyspace-bug-finder/) | R2018a | [MISRA C:2012 Rule 16.1](https://www.mathworks.com/help/bugfinder/ref/misrac2012rule16.1.html) | All switch statements shall be well-formed |
| [PRQA QA-C](https://wiki.sei.cmu.edu/confluence/display/c/PRQA+QA-C) | 9.5 | **3234<br />2008<br />2882** | 一部実装済み |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/pvs-studio/) | 6.23 | **[V622](https://www.viva64.com/en/w/v622/)** | <br /> |
| [RuleChecker](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/rulechecker/) | 18.10 | **switch-skipped-code** | 実装済み |

## 関連するガイドライン

[(テーブルの説明)](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/front-matter/introduction/how-this-coding-standard-is-organized/#HowthisCodingStandardisOrganized-RelatedGuidelines)

| Taxonomy | Taxonomy item | Relationship |
| --- | --- | --- |
| [MISRA C:2012](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-MISRA12) | Rule 16.1 (required) | Prior to 2018-01-12: CERT: Unspecified Relationship |

## 参考情報

|  |  |
| --- | --- |
| \[[ISO/IEC 9899:2011](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-ISO-IEC9899-2011)] | 6.8.4.2, "The `switch` Statement" |

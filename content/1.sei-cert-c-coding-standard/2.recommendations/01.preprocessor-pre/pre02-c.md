---
title: "PRE02-C. マクロ置換リストは括弧で囲む"
description: ""
legacy: true
lastUpdatedDate: "2017-05-09"
tags:
  - recommendation
  - ldra
  - pre
  - expressions
  - rose-na-macros
  - exceptions
  - android-applicable
---

マクロ置換リストは括弧で囲み、優先度の低い演算子をその周囲の式から保護すべきである。「[PRE00-C. 関数形式マクロよりもインライン関数やスタティック関数を使う](/sei-cert-c-coding-standard/recommendations/preprocessor-pre/pre00-c)」および「[PRE01-C. マクロ内の引数名は括弧で囲む](/sei-cert-c-coding-standard/recommendations/preprocessor-pre/pre01-c)」も参照のこと。

## 違反コード

以下に示す `CUBE()` マクロ定義は置換リストを括弧で囲んでいない。

::code-block{quality="bad"}
``` c
#define CUBE(X) (X) * (X) * (X)
int i = 3;
int a = 81 / CUBE(i);
```
::

そのため、次のような呼び出し

::code-block{quality="bad"}
``` c
int a = 81 / CUBE(i);
```
::

は以下のように展開される。

::code-block{quality="bad"}
``` c
int a = 81 / i * i * i;
```
::

これは以下のように評価される。

::code-block{quality="bad"}
``` c
int a = ((81 / i) * i) * i);  /* 243 に評価される */
```
::

これは意図した動作ではない。

## 適合コード

置換リストを括弧で囲むことで、`CUBE()` マクロはこの手の呼び出しに対して正しく展開される。

::code-block{quality="good"}
``` c
#define CUBE(X) ((X) * (X) * (X))
int i = 3;
int a = 81 / CUBE(i);
```
::

ただし、この適合コードは「[PRE00-C. 関数形式マクロよりもインライン関数やスタティック関数を使う](/sei-cert-c-coding-standard/recommendations/preprocessor-pre/pre00-c)」に違反している。インライン関数として実装する方がよい。

## 違反コード

以下の違反コード例では、`END_OF_FILE` を `-1` として定義している。マクロ置換リストは、単項否定演算子の後に整数リテラル `1` が続いている。

::code-block{quality="bad"}
``` c
#define END_OF_FILE -1
/* ... */
if (getchar() END_OF_FILE) {
   /* ... */
}
```
::

このコード例では、条件文を `getchar() != END_OF_FILE`と書くべきところ、うっかり比較演算子を書き忘れてしまっている。(「[void MSC02-C. Avoid errors of omission](https://www.securecoding.cert.org/confluence/x/awE)」を参照。) マクロが展開されると、条件式となるべき部分が演算式 `getchar()-1` として評価されてしまう。これは構文的には正しいのだが、もちろんプログラマの意図したところではない。この例はまた、「[DCL00-C. 不変(immutable)オブジェクトは const 修飾する](/sei-cert-c-coding-standard/recommendations/declarations-and-initialization-dcl/dcl00-c)」にも違反している。

`END_OF_FILE` の定義で `-1` を括弧で囲めば、マクロ展開は正しく評価される。

``` c
#define END_OF_FILE (-1)
```

一度この変更を行えば、この違反コード例はコンパイルできなくなる。マクロが展開されると条件式は `getchar() (-1)` になるが、これはもはや構文的には正しくないからだ。`END_OF_FILE` のあとには空白が必要なことに注意。空白がないと[関数形式マクロ](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-function-likemacro)になってしまう(`−1` は仮引数にはなりえないのでマクロ定義として正しい形式になっていない)。

## 適合コード

以下の適合コードでは、「[DCL00-C. 不変(immutable)オブジェクトは const 修飾する](/sei-cert-c-coding-standard/recommendations/declarations-and-initialization-dcl/dcl00-c)」に適合するよう、マクロ定義を列挙定数に置き換えている。また、`EOF` は `<stdio.h>` ヘッダで定義された予約済みマクロであり、「[DCL37-C. 予約済みの識別子を宣言または定義しない](/sei-cert-c-coding-standard/rules/declarations-and-initialization-dcl/dcl37-c)」に適合するために別の識別子を使用する必要がある。

::code-block{quality="good"}
``` c
enum { END_OF_FILE = -1 };
/* ... */
if (getchar() != END_OF_FILE) {
   /* ... */
}
```
::

## 例外

**PRE02-C-EX1:** 単一の識別子もしくは関数呼び出しに展開されるマクロは、周囲の式の中の演算子の優先順位の影響を受けない。したがって、そのようなマクロの置換リストには括弧をつけなくてもよい。

``` c
#define MY_PID getpid()
```

**PRE02-C-EX2:** 配列の添字演算子 `[]` を使った配列参照に展開されるマクロや、`.` 演算子や `->` 演算子を使って構造体のメンバや共用体オブジェクトを意味する式に展開されるマクロの場合は、演算子が前についても評価順序に影響はないので、括弧を付けなくてもよい。

``` c
#define NEXT_FREE block->next_free
#define CID customer_record.account.cid
#define TOOFAR array[MAX_ARRAY_SIZE]
```

## リスク評価

マクロ置換リストを括弧で囲まないと予期せぬ結果を引き起こすおそれがある。

| レコメンデーション | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| PRE02-C | 中 | 中 | 低 | **P12** | **L1** |

### 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/codesonar/) | 4.4 | **LANG.PREPROC.MACROEND** **LANG.PREPROC.MACROSTART<br />** | Macro Does Not End With ) or } Macro Does Not Start With ( or { |
| [ECLAIR](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/eclair/) | 1.2 | **CC2.PRE02<br />** | 実装済み |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/klocwork/) | 2017 | **[MISRA.DEFINE.BADEXP](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)** |  |
| [LDRA tool suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/ldra/) | 9.5.6 | **77 S<br />** | 実装済み |
| [Parasoft C/C++test](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | 9.5 | MISRA-096 | Fully implemented |
| [PRQA QA-C](https://www.securecoding.cert.org/confluence/display/c/PRQA+QA-C) | 8.2 | **3409** | 実装済み |

## 関連するガイドライン

|  |  |
| --- | --- |
| SEI CERT C++ Coding Standard | PRE02-CPP. Macro replacement lists should be parenthesized |
| [ISO/IEC TR 24772:2013](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-ISO-IECTR24772-2013) | Operator Precedence/Order of Evaluation \[JCW]<br />Pre-processor Directives \[NMP] |

## 参考資料

|  |  |
| --- | --- |
| \[[Plum 1985](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-Plum85)] | Rule 1-1 |
| \[[Summit 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-Summit05)] | Question 10.1 |

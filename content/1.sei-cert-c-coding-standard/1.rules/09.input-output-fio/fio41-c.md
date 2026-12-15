---
title: "FIO41-C. 副作用を持つストリーム引数を getc()、putc()、getwc()、putwc() に渡さない"
description: ""
legacy: true
lastUpdatedDate: "2021-06-05"
tags:
  - in-cpp
  - ptc
  - ldra
  - android-unknown
  - character
  - fio
  - rose-na-macros
  - rule
---

`getc()`、`putc()`、これらのワイド文字版の `getwc()`、`putwc()` の呼び出しに副作用を持つストリーム引数を使わないこと。これらの関数が安全でないマクロとして実装されている場合、ストリーム引数は複数回評価される可能性がある。(詳細は [PRE31-C. Avoid side effects in arguments to unsafe macros](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/rules/preprocessor-pre/pre31-c/) を参照。)

このルールは `putc()` の文字引数や `putwc` のワイド文字引数には適用されない。これらの文字引数は一度だけ評価されることが保証されている。

## 違反コード (`getc()`)

以下の違反コード例は、ストリーム引数で `getc()` 関数を呼び出している。`getc()` がマクロとして実装されている場合、ファイルが複数回オープンされる可能性がある(「[FIO24-C. すでにオープンされているファイルをオープンしない](/sei-cert-c-coding-standard/recommendations/input-output-fio/fio24-c)」を参照)。

::code-block{quality="bad"}
``` c
#include <stdio.h>

void func(const char *file_name) {
  FILE *fptr;

  int c = getc(fptr = fopen(file_name, "r"));
  if (feof(fptr) || ferror(fptr)) {
    /* エラー処理 */
  }

  if (fclose(fptr) == EOF) {
    /* エラー処理 */
  }
}
```
::

この違反コード例は、`fopen()` がエラーを返していないかどうかをチェックしていないため、「[ERR33-C. 標準ライブラリ関数のエラーを検出し対処する](/sei-cert-c-coding-standard/rules/error-handling-err/err33-c)」にも違反している。

## 適合コード (`getc()`)

以下の適合コードでは、`getc()` の前に `fopen()` を呼び出しており、その返り値のエラーもチェックしている。

::code-block{quality="good"}
``` c
#include <stdio.h>
 
void func(const char *file_name) {
  int c;
  FILE *fptr;

  fptr = fopen(file_name, "r");
  if (fptr == NULL) {
    /* エラー処理 */
  }

  c = getc(fptr);
  if (c == EOF) {
    /* エラー処理 */
  }

  if (fclose(fptr) == EOF) {
    /* エラー処理 */
  }
}
```
::

## 違反コード (`putc()`)

以下の違反コード例では、`putc()` にはストリーム引数が渡されている。`putc()` がマクロとして実装されている場合、引数は複数回評価されてしまう可能性がある。

::code-block{quality="bad"}
``` c
#include <stdio.h>
 
void func(const char *file_name) {
  FILE *fptr = NULL;
  int c = 'a';
 
  while (c <= 'z') {
    if (putc(c++, fptr ? fptr :
         (fptr = fopen(file_name, "w"))) == EOF) {
      /* エラー処理 */
    }
  }

  if (fclose(fptr) == EOF) {
    /* エラー処理 */
  }
}
```
::

`putc()` マクロがその第2引数を複数回評価しても、`?:` 演算子が `fopen()` の複数回の呼び出しを防止しているため、安全なように見えるかもしれない。しかし、第2引数が複数回評価されるときに `fptr` への代入と `fptr` の評価が同じタイミングで発生する可能性があるため、[未定義動作](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-undefinedbehavior)となる。また、`fopen()` の返り値をチェックしていないため、「[ERR33-C. 標準ライブラリ関数のエラーを検出し対処する](/sei-cert-c-coding-standard/rules/error-handling-err/err33-c)」にも違反している。

## 適合コード (`putc()`)

以下の適合コードでは、`putc()` の引数は副作用を持たないものになっている。

::code-block{quality="good"}
``` c
#include <stdio.h>

void func(const char *file_name) {
  int c = 'a';
  FILE *fptr = fopen(file_name, "w");

  if (fptr == NULL) {
    /* エラー処理 */
  }

  while (c <= 'z') {
    if (putc(c++, fptr) == EOF) {
      /* エラー処理 */
    }
  }

  if (fclose(fptr) == EOF) {
    /* エラー処理 */
  }
}
```
::

`putc()` は第1引数の評価が一度だけであることを保証しているため、`c++` は安全である。

NOTE: このコード例の出力は、実行環境が扱っている文字セットにより異なる。たとえば、ISO-8859 や Unicode など ASCII 由来のコードセットを使用する実行環境で実行した場合、アルファベットの小文字 26 文字が出力される。しかし、Codepage 037 や Codepage 285 など EBCDIC 由来のコードセットを使用する実行環境で実行すると、引用符や記号も出力されるだろう。

## リスク評価

副作用のある式を `getc()`、`putc()`、`getwc()` のストリーム引数として使用すると、[予期せぬ動作](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-unexpectedbehavior)や[プログラムの異常終了](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-abnormaltermination)を引き起こす可能性がある。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| FIO41-C | 低 | 低 | 中 | **P2** | **L3** |

### 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| Astrée | 20.10 | **stream-argument-with-side-effects** | 実装済み |
| [Helix QAC](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/helix-qac/) | <br />2021.1 | **C5036** **C++3225, C++3229** | <br /> |
| [LDRA tool suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/ldra/) | 9.7.1 | **35 D, 1 Q, 9 S,<br />30 S, 134 S** | 実装済み |
| [Parasoft C/C++test](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | 2021.1 | **CERT_C-FIO41-a**<br />**CERT_C-FIO41-b**<br />**CERT_C-FIO41-c**<br />**CERT_C-FIO41-d**<br />**CERT_C-FIO41-e** | The value of an expression shall be the same under any order of evaluation that the standard permitsDon't write code that depends on the order of evaluation of function arguments<br />Don't write code that depends on the order of evaluation of function designator and function arguments<br />Don't write code that depends on the order of evaluation of expression that involves a function call<br />A full expression containing an increment (++) or decrement (--) operator should have no other potential side effects |
| [Polyspace Bug Finder](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/polyspace-bug-finder/) | R2021a | [CERT C: Rule FIO41-C](https://www.mathworks.com/help/bugfinder/ref/certcrulefio41c.html) | Checks for stream arguments with possibly unintended side effects (rule fully covered) |
| [PRQA QA-C](https://wiki.sei.cmu.edu/confluence/display/c/PRQA+QA-C) | 9.7 | **5036** | <br /> |
| [PRQA QA-C++](https://wiki.sei.cmu.edu/confluence/pages/viewpage.action?pageId=142409849) | 4.4 | **3225, 3229** | <br /> |
| [RuleChecker](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/rulechecker/) | 20.10 | **stream-argument-with-side-effects** | 実装済み |

## 関連するガイドライン

[(テーブルの説明)](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/front-matter/introduction/how-this-coding-standard-is-organized/#HowthisCodingStandardisOrganized-RelatedGuidelines)

| Taxonomy | Taxonomy item | Relationship |
| --- | --- | --- |
| [CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [FIO24-C. すでにオープンされているファイルをオープンしない](/sei-cert-c-coding-standard/recommendations/input-output-fio/fio24-c) | Prior to 2018-01-12: CERT: Unspecified Relationship |
| [CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [EXP30-C. 副作用が発生する式の評価順序に依存しない](/sei-cert-c-coding-standard/rules/expressions-exp/exp30-c) | Prior to 2018-01-12: CERT: Unspecified Relationship |

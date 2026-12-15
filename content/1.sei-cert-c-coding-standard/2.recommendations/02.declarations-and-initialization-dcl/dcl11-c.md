---
title: "DCL11-C. 可変引数関数に関連する型問題について理解する"
description: ""
legacy: true
lastUpdatedDate: "2020-06-16"
tags:
  - recommendation
  - rose-gcc
  - compass/rose
  - android-applicable
  - gcc
  - dcl
---

可変引数関数の可変引数(関数宣言における `...` の部分に相当する)は、`va_arg()` マクロによって解釈される。`va_arg()` マクロは、実装された可変引数関数本体のなかで、初期化された引数リストから次の引数を抽出する。抽出されるオブジェクトのサイズは指定された型により決定される。型とそれに対応する実引数が一致していない場合、動作は[未定義](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-undefinedbehavior)となり、データの誤解釈やアラインメントエラーを引き起こす恐れがある(「[EXP36-C. ポインタをより厳密にアラインされるポインタ型に変換しない](/sei-cert-c-coding-standard/rules/expressions-exp/exp36-c)」を参照)。

コンパイラは可変引数関数に渡される可変引数の型をチェックしない。そのため、プログラマは、実引数に既定の実引数拡張を行った後の型が、対応する仮引数の型と適合することを保証する義務がある。

- `int` よりも順位の低い型の整数引数は、その型の値をすべて `int`で保持できるならば、`int`に格上げされる。そうでなければ、`unsigned int` に格上げされる(「*整数の格上げ*」)。
- `float` 型の引数は `double` に格上げされる。

## 違反コード (型解釈エラー)

C の `printf()` 関数は可変引数関数として実装されている。以下の違反コード例では、null終端バイト文字列と整数引数を、書式指定文字列の指定に反して入れ換えてしまっている。従って、整数はnull終端バイト文字列へのポインタとして解釈され、参照される。これは恐らくプログラムの[異常終了](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-abnormaltermination)を引き起こすだろう。同様に、ポインタ `error_message` は整数型として解釈されることに注意。

::code-block{quality="bad"}
``` c
const char *error_msg = "Error occurred";
/* ... */
printf("%s:%d", 15, error_msg);
```
::

## 適合コード (型解釈エラー)

以下の適合コードでは、書式指定文字列を変更し、適切な変換指定子が引数に対応している。

::code-block{quality="good"}
``` c
const char *error_msg = "Error occurred";
/* ... */
printf("%d:%s", 15, error_msg);
```
::

このように、書式指定関数に渡される引数が与えられた書式指定文字列と適切に対応するよう注意しなくてはならない。

## 違反コード (型アラインメントエラー)

以下のコード例では、`printf()` 関数は間違って `%d` 指定子を使って `long long` 型整数を処理する。これにより、値が引数リストから抽出される際にデータの欠損や間違った表現につながるかもしれない。

::code-block{quality="bad"}
``` c
long long a = 1;
const char msg[] = "Default message";
/* ... */
printf("%d %s", a, msg);
```
::

`long long` は解釈されなかったため、`long long` がより多くの記憶域を使用する場合、その次の書式指定子 `%s` が指す位置が予期せずずれてしまい、メッセージへのポインタの代わりに未知のデータが使用されることになるかもしれない。

## 適合コード (型アラインメントエラー)

以下の適合コードは、長さ修飾子`ll` を `%d` 書式指定子に追加しており、その結果 `printf()` の可変引数パーサーが、可変引数リストから、`long long`引数に対応する正しいバイト数を抽出する。

::code-block{quality="good"}
``` c
long long a = 1;
const char msg[] = "Default message";
/* ... */
printf("%lld %s", a, msg);
```
::

## 違反コード (`NULL`)

C 標準では、`NULL` を整数定数またはポインタ定数のいずれか(実装定義)と定めている。`NULL` が可変引数を持たない関数にポインタ型実引数として渡される場合には適切な型変換が行われる。しかし、可変引数を持つ関数に可変引数として渡される場合には、例え `sizeof(NULL) != sizeof(void *)` だったとしても型変換は行われない。これが問題になるのは次のような状況だ:

- ポインタ型と整数型のサイズが異なっており、`NULL` が整数定数として定義されている。あるいは、
- サイズの異なる複数のポインタ型が提供されており、`NULL` が `void` へのポインタと定義されている。この場合 `NULL` は `char` 型へのポインタと同じサイズを持つとされており(C11 セクション6.2.5、パラグラフ28)、仮引数で指定されているポインタ型と異なるサイズとなる可能性がある

このような状況では、次のコードは[未定義の動作](/confluence/display/c/BB.+Definitions#BB.Definitions-undefinedbehavior)となる。

::code-block{quality="bad"}
``` c
char* string = NULL;
printf("%s %d\n", string, 1);
```
::

`int` 型が 32 ビット、ポインタ型が 64 ビットのシステムでは、`printf()` が、2 番目の引数 `NULL` をポインタの上位ビット、3 番目の引数 `1` をポインタの下位ビットと解釈してしまうかもしれない。この場合、`printf()` は、値 `0x00000001` をポインタ値として使用して出力を行い、さらに `%d` 変換指定子に対応する値を読み取ろうとする。しかし、そこに呼出し元から提供されているものはなにもない。

## 適合コード (`NULL`)

この適合コードでは、`printf()` に `NULL` を渡さないようにしている。

::code-block{quality="good"}
``` c
char* string = NULL;
printf("%s %d\n", (string ? string : "null"), 1);
```
::

## リスク評価

可変引数関数に渡される引数の型と関数本体が想定する型が食い違うと、[プログラムが異常終了](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/bb-definitions/#BB.Definitions-abnormaltermination)したり、意図せぬ情報漏えいにつながる可能性がある。

| レコメンデーション | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| DCL11-C | 高 | 中 | 高 | **P6** | **L2** |

### 自動検出（最新の情報は[こちら](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/recommendations/declarations-and-initialization-dcl/dcl11-c/#DCL11-C.Understandthetypeissuesassociatedwithvariadicfunctions-AutomatedDetection)）

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Axivion Bauhaus Suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/axivion-bauhaus-suite/) | 6.9.0 | **CertC-DCL11** | <br /> |
| [Compass/ROSE](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/rose/) | <br /> | <br /> | 現在、このレコメンデーションの違反は検出*されない*。可変引数関数の作成者とその呼び出し側の取り決めを強制することが困難なため、このレコメンデーションの違反を自動検出することは一般に不可能であるが、`printf()` 系関数へ渡される引数の型が正しいことを強制するのは比較的容易なはずである。 |
| [ECLAIR](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/eclair/) | 1.2 | **CC2.DCL11** | 部分的に実装済み |
| [GCC](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/gcc/) | 4.3.5 | <br /> | `-Wall` を指定すると、書式指定出力関数に渡される引数の型が食い違う場合に警告する |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/klocwork/) | 2018 | **[MISRA.FUNC.VARARG](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.PRINT_FORMAT_MISMATCH.BAD](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.PRINT_FORMAT_MISMATCH.UNDESIRED](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.SCAN_FORMAT_MISMATCH.BAD](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.SCAN_FORMAT_MISMATCH.UNDESIRED](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.PRINT_IMPROP_LENGTH](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.PRINT_PARAMS_WRONGNUM.FEW](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.PRINT_PARAMS_WRONGNUM.MANY](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)**<br />**[SV.FMT_STR.UNKWN_FORMAT.SCAN](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)** | <br /> |
| [LDRA tool suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/ldra/) | 9.7.1 | **41 S, 589 S<br />** | 部分的に実装済み |
| [Parasoft C/C++test](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | 10.4.1 | **CERT_C-DCL11-a**<br />**CERT_C-DCL11-b**<br />**CERT_C-DCL11-c**<br />**CERT_C-DCL11-d**<br />**CERT_C-DCL11-e**<br />**CERT_C-DCL11-f** | There should be no mismatch between the '%s' or '%c' tag from format string and its corresponding argument in 'printf' function invocation<br />There should be no mismatch between the '%f' tag from format string and its corresponding argument in 'printf' function invocation<br />There should be no mismatch between the '%i' or '%d' tag from format string and its corresponding argument in 'printf' function invocation<br />There should be no mismatch between the '%u' tag from format string and its corresponding argument in 'printf' function invocation<br />There should be no mismatch between the '%p' tag from format string and its corresponding argument in 'printf' function invocation<br />There should be no difference between the number of tags from format string and the number of corresponding argument in 'printf' function invocation |
| [Parasoft Insure++](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | <br /> | <br /> | Runtime analysis |
| [Polyspace Bug Finder](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/polyspace-bug-finder/) | R2018a | [Format string specifiers and arguments mismatch](https://www.mathworks.com/help/bugfinder/ref/formatstringspecifiersandargumentsmismatch.html) [MISRA C:2012 Rule 17.1](https://www.mathworks.com/help/bugfinder/ref/misrac2012rule17.1.html)<br /> | String specifiers do not match corresponding arguments The features of \<stdarg.h> shall not be used |
| [PRQA QA-C](https://wiki.sei.cmu.edu/confluence/display/c/PRQA+QA-C) | 9.5 | **0179 (U), 0184 (U), 0185 (U), 0186 (U), 0190 (U),<br />** **0191 (U), 0192 (U), 0193 (U), 0194 (U), 0195 (U),<br />** **0196 (U), 0197 (U), 0198 (U), 0199 (U), 0200 (U),<br />** **0201 (U), 0206 (U), 0207, 0208** | 部分的に実装済み |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/pvs-studio/) | 6.23 | **[V576](https://www.viva64.com/en/w/v576/)** | <br /> |

## 関連するガイドライン

|  |  |
| --- | --- |
| [ISO/IEC TR 24772:2013](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-ISO-IECTR24772-2013) | Type System \[IHN]<br />Subprogram Signature Mismatch \[OTR] |
| [MISRA C:2012](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-MISRA12) | Rule 17.1 (required) |

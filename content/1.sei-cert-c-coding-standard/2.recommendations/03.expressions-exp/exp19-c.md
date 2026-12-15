---
title: "EXP19-C. if、for、while 文の本体は波括弧で囲む"
description: ""
legacy: true
lastUpdatedDate: "2024-08-20"
tags:
  - exp
  - recommendation
  - exportable-c++
  - android-applicable
---

`if`、`for`、`while` 文に対しては、本体に単一の文しか含まれていない場合でも、必ず開始と終了の波括弧を使用すること。

`if`、`while`、`for` 文をマクロの中で使用する場合、マクロ定義の最後をセミコロンで終端すべきではない（「[PRE11-C. マクロ定義をセミコロンで終端しない](/sei-cert-c-coding-standard/recommendations/preprocessor-pre/pre11-c)」を参照）。

波括弧を使用することでコードの一貫性が保たれ、読みやすさも向上する。より重要なことは、文が 1 つしかない本体に新たに文を追加するときに、字下げがその構造に対する強固な（しかし誤解を招きやすい）目安となるため、波括弧を付けるのを忘れがちな点である。

また、波括弧を用いると、複数にわたる文からなるマクロを正しく展開するのにも役立つ。複数にわたる文からなるマクロは `do-while` ループで包むべきだ(「[PRE10-C. 複数にわたる文からなるマクロは do-while ループで包む](/sei-cert-c-coding-standard/recommendations/preprocessor-pre/pre10-c)」を参照)。しかし、`do-while` ループがなくても、波括弧を使用することでマクロが意図したとおりに展開されることを保証できる。

## 違反コード

次のコード例は、波括弧を付けずに `if` 文を使用してユーザの認証を行っている。

::code-block{quality="bad"}
``` c
int login;

if (invalid_login())
  login = 0;
else
  login = 1;
```
::

上記のコードにログインが有効かどうかを判定するデバッグ文を追加したときに、プログラマが開始と終了の波括弧を追加し忘れたとする。

::code-block{quality="bad"}
``` c
int login;

if (invalid_login())
  login = 0;
else
  printf("Login is valid\n");  /* デバッグ行がここに追加される */
  login = 1;                   /* この行はログインが有効かどうかを問わず常に実行される */
```
::

コードの字下げが原因で、意図した通りにコードが機能しないということがわかりにくいため、セキュリティの侵害につながる可能性がある。

## 適合コード

次の適合コードでは、本体が単一の文であっても開始と終了の波括弧を使用している。

::code-block{quality="good"}
``` c
int login;

if (invalid_login()) {
  login = 0;
} else {
  login = 1;
}
```
::

## 違反コード

次のコード例では、`if` と `else` の本体を波括弧で囲まずに、`if` 文の中で `if` 文を入れ子にしている。

::code-block{quality="bad"}
``` c
int privileges;

if (invalid_login())
  if (allow_guests())
    privileges = GUEST;
else
  privileges = ADMINISTRATOR;
```
::

字下げが原因で、プログラマはユーザのログインが有効な場合に限りユーザに管理者権限が与えられると考えてしまうかもしれない。しかし、`else` 文は実際には内側の `if` 文と結び付けられている。

::code-block{quality="bad"}
``` c
int privileges;

if (invalid_login())
  if (allow_guests())
    privileges = GUEST;
  else
    privileges = ADMINISTRATOR;
```
::

これはセキュリティの抜け道であり、ログインが無効のユーザでも管理者権限を取得できてしまう可能性がある。

## 適合コード

次の適合コードは、波括弧を追加することであいまいさを排除し、権限が正しく割り当てられることを保証している。

::code-block{quality="good"}
``` c
int privileges;

if (invalid_login()) {
  if (allow_guests()) {
    privileges = GUEST;
  } 
} else {
  privileges = ADMINISTRATOR;
}
```
::

## 違反コード (empty block)

以下のコードは、本体を持たない `while` 文である。

::code-block{quality="bad"}
``` c
while (invalid_login());
```
::

`invalid_login()` が、ログイン失敗の警告表示などのような副作用を何も発生させないものであったならば、「[MSC12-C. プログラムに対して作用しないコードを検出して削除する](/sei-cert-c-coding-standard/recommendations/miscellaneous-msc/msc12-c)」にも違反していることになる。

## 適合コード (empty block)

以下の適合コードでは、空のブロックを置くことでプログラマーの意図を明示している。

::code-block{quality="good"}
``` c
while (invalid_login()) {}
```
::

## リスク評価

| レコメンデーション | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| EXP19-C | 中 | 中 | 中 | **P8** | **L2** |

### 自動検出（最新の情報は[こちら](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/recommendations/expressions-exp/exp19-c/#EXP19C.Usebracesforthebodyofanif,for,orwhilestatement-AutomatedDetection)）

|  |  |  |  |
| --- | --- | --- | --- |
| **ツール** | **バージョン** | **チェッカー** | **説明** |
| Astrée | 24.04 | **compound-ifelse** **compound-loop** | Fully checked |
| [Axivion Bauhaus Suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/axivion-bauhaus-suite/) | 7.2.0 | **CertC-EXP19** | Fully implemented |
| [Helix QAC](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/helix-qac/) | 2024.2 | **C2212** | <br /> |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/klocwork/) | 2024.2 | **MISRA.IF.NO_COMPOUND**<br />**MISRA.STMT.NO_COMPOUND** | <br /> |
| [LDRA tool suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/ldra/) | 9.7.1 | **11 S, 12 S, 428 S** | Fully Implemented |
| [Parasoft C/C++test](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | 2023.1 | **CERT_C-EXP19-a<br />** | The statement forming the body of a 'switch', 'while', 'do...while' or 'for' statement shall be a compound statement |
| [PC-lint Plus](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/pc-lint-plus/) | 1.4 | **9012** | Fully supported |
| [Polyspace Bug Finder](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/polyspace-bug-finder/) | R2024a | [CERT C: Rec. EXP19-C](https://www.mathworks.com/help/bugfinder/ref/certcrec.exp19c.html) | Checks for iteration or selection statement body not enclosed in braces (rec. fully covered) |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/pvs-studio/) | 7.31 | [**V563**](https://pvs-studio.com/en/docs/warnings/v563/), [**V628**](https://pvs-studio.com/en/docs/warnings/v628/), [**V640**](https://pvs-studio.com/en/docs/warnings/v640/), **[V705](https://pvs-studio.com/en/docs/warnings/v705/)** | <br /> |
| [RuleChecker](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/rulechecker/) | 24.04 | **compound-ifelse** **compound-loop** | Fully checked |
| SonarQube C/C++ Plugin | 3.11 | **[S121](https://www.sonarsource.com/products/codeanalyzers/sonarcfamilyforcpp/rules-c.html#RSPEC-121)** | <br /> |

### 関連する脆弱性

[CVE-2014-1266](http://web.nvd.nist.gov/view/vuln/detail?vulnId=CVE-2014-1266) was due, in large part, to failing to follow this recommendation. There is a spurious "goto fail" statement on line 631 of [sslKeyExchange.c](http://opensource.apple.com/source/Security/Security-55471/libsecurity_ssl/lib/sslKeyExchange.c?txt). This "goto" gets executed unconditionally, even though it is indented as if it were part of the preceding "if" statement.  As a result, the call to sslRawVerify (which performs the actual signature verification) is rendered dead code.  \[[ImperialViolet 2014](https://www.imperialviolet.org/2014/02/22/applebug.html)]. If the body of the "if" statement had been enclosed in braces, then this defect likely would not have happened.

## 関連するガイドライン

|  |  |
| --- | --- |
| [MISRA C:2012](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-MISRA12) | Rule 15.6 (required) |

## 参考資料

|  |  |
| --- | --- |
| \[[GNU 2010](https://www.sei.cmu.edu/confluence/display/c/AA.+Bibliography#AA.Bibliography-GNU10)] | [Coding Standards, Section 5.3, "Clean Use of C Constructs"](http://www.gnu.org/prep/standards/standards.html#Syntactic-Conventions) |

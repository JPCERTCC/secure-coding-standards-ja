---
title: "EXP15-C. if、for、while 文と同じ行にセミコロンを使用しない"
description: ""
legacy: true
lastUpdatedDate: "2018-12-25"
tags:
  - klocwork
  - exp
  - recommendation
  - android-applicable
---

`if` 文、`for` 文、`while` 文と同じ行にセミコロンを使用しないこと。このようなセミコロンは、プログラマが間違いを犯したことを示唆しており、予期せぬ動作を引き起こす可能性がある。

## 違反コード

次の違反コード例では、`if` 文と同じ行にセミコロンが置かれている。

::code-block{quality="bad"}
``` c
if (a == b); {
  /* ... */
}
```
::

## 適合コード

上記の例では、セミコロンは誤って挿入されていた可能性が高い。

::code-block{quality="good"}
``` c
if (a == b) {
  /* ... */
}
```
::

## Risk Assessment

余計な文字が残っていると、プログラムの意図せぬ動作につながる可能性がある。

| レコメンデーション | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| EXP15-C | 高 | 高 | 低 | **P27** | **L1** |

### 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [Axivion Bauhaus Suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/axivion-bauhaus-suite/) | 6.9.0 | **CertC-EXP15** | Fully implemented |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/codesonar/) | 5.0p0 | **LANG.STRUCT.EBS** | Empty branch statement |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/klocwork/) | 2018 | **[SEMICOL](https://support.roguewave.com/documentation/klocwork/en/current/certcandcsecurecodingstandardidsmappedtoklocworkcandccheckers/)** | <br /> |
| [LDRA tool suite](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/ldra/) | 9.7.1 | **11 S, 12 S, 428 S** | 実装済み |
| [Parasoft C/C++test](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/parasoft/) | 10.4.1 | **CERT_C-EXP15-a** | Suspicious use of semicolon |
| [PRQA QA-C](https://wiki.sei.cmu.edu/confluence/display/c/PRQA+QA-C) | 9.5 | 3109 | <br /> |
| [PVS-Studio](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/ee-analyzers/pvs-studio/) | 6.23 | [**V529**](https://www.viva64.com/en/w/v529/), **[V715](https://www.viva64.com/en/w/v715/)** | <br /> |
| SonarQube C/C++ Plugin | 3.11 | **[S1116](https://www.sonarsource.com/products/codeanalyzers/sonarcfamilyforcpp/rules-c.html#RSPEC-1116)** | <br /> |

## 関連するガイドライン

|  |  |
| --- | --- |
| [SEI CERT Oracle Coding Standard for Java](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/) | [MSC51-J. Do not place a semicolon immediately following an if, for, or while condition](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/recommendations/miscellaneous-msc/msc51-j/) |
| [ISO/IEC TR 24772:2013](https://cmu-sei.github.io/secure-coding-standards/sei-cert-c-coding-standard/back-matter/aa-bibliography/#AA.Bibliography-ISO-IECTR24772-2013) | Likely Incorrect Expression \[KOA] |
| [MITRE CWE](https://cwe.mitre.org/) | [CWE-480](https://cwe.mitre.org/data/definitions/480.html), Use of incorrect operator |

## 参考資料

|  |  |
| --- | --- |
| \[[Hatton 1995](https://wiki.sei.cmu.edu/confluence/display/seccode/AA.+Bibliography)] | Section 2.7.2, "Errors of Omission and Addition" |

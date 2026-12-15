---
title: "IDS04-J. ZipInputStream からファイルを安全に展開する"
description: ""
legacy: true
lastUpdatedDate: "2026-07-14"
tags:
  - android-implementation-detail-java
  - draft
  - android
  - resource-exhaustion
  - ids
  - rule
---

Java では、ZIP 形式や GZIP 形式のデータの読込み、作成、更新を行うための `java.util.zip` パッケージが提供されている。

`java.util.zip.ZipInputStream` を使って ZIP ファイルを展開する際には、考慮すべきセキュリティ上の注意点が多々存在する。まずひとつめの問題は、ZIP ファイルに記録されているファイル名情報にはディレクトリパスが含まれている可能性があるということである。このようなファイル名をそのまま使って展開すると、想定しているディレクトリの外部に展開されるかもしれない。この手法は、システムファイルを上書きさせる攻撃でよく使われ、*ディレクトリトラバーサル* あるいは *path equivalence* と呼ばれている。この脆弱性を防ぐには、展開処理の前に、ファイルパスを正規化(canonicalize)して適切な値であるかどうかを検証するとよい。「[FIO16-J. パス名は検証する前に正規化する](/sei-cert-oracle-coding-standard-for-java/rules/input-output-fio/fio16-j)」を参照。

ふたつめの問題は、展開処理がシステムリソースを大量に消費することがあるということだ。zip 圧縮の圧縮比はとても大きくなることがあることが知られている\[[Mahmoud 2002](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Mahmoud02)]。例えば、*a* が並んだ行と*b*が並んだ行が交互に現れるファイルを圧縮すると 1/200 以上にもなることがある。また、圧縮アルゴリズムに応じたデータをうまく用意すれば、さらに高い圧縮比を得られる可能性もある。この性質を悪用すると、ごく小さなサイズの細工された ZIP ファイルや GZIP ファイルの展開処理によりシステムリソースを大量に消費させる攻撃が可能になる。このようなファイルは*zip 爆弾*と呼ばれている。zip 爆弾の例としては、*[42.zip](http://www.unforgettable.dk/)* が知られている。これはサイズ42[キロバイト](https://en.wikipedia.org/wiki/Kilobyte)の [zip ファイル](https://en.wikipedia.org/wiki/Zip_file)で、なかには zip ファイルを16個含んでおり、個々の zip ファイルはさらに16個の zip ファイルを含む。このような入れ子構造が5階層に渡って続き、最終的には 4.3 [ギガバイト](https://en.wikipedia.org/wiki/Gigabyte) (4 294 967 295 バイト、つまりおよそ 3.99 [GiB](https://en.wikipedia.org/wiki/Gibibyte)) のファイルに展開される。全ての zip ファイルを展開すると、合計 4.5 [ペタバイト](https://en.wikipedia.org/wiki/Petabyte) (4 503 599 626 321 920 バイト、つまりおよそ 3.99 [PiB](https://en.wikipedia.org/wiki/Pebibyte)) となる。このように zip 爆弾の典型的な構造は、高い圧縮比を得るために同一ファイルを複数含む形になっていることが多い。対策としては、このような構造を検知して展開処理を中断する、あるいはシステムリソースの使用量が一定の制限を超えたら展開処理を中断する、といった仕組みが必要である。どの程度の制限をかけるべきかについては、システム環境や想定される動作環境に依存する。

## 違反コード

この違反コード例では、展開しようとするファイルのファイル名が適切なものかどうかを検証しないまま `FileOutputStream` のコンストラクタに直接渡している。また、展開によってどのくらいリソースを消費するかもチェックしていない。したがって、展開処理は最後まで行われるかもしれないし、途中でリソースが消費し尽くされるかもしれない。

::code-block{quality="bad"}
``` java
static final int BUFFER = 512;
// ...

public final void unzip(String filename) throws java.io.IOException{
  FileInputStream fis = new FileInputStream(filename);
  ZipInputStream zis = new ZipInputStream(new BufferedInputStream(fis));
  ZipEntry entry;
  try {
    while ((entry = zis.getNextEntry()) != null) {
      System.out.println("Extracting: " + entry);
      int count;
      byte data[] = new byte[BUFFER];
      // ファイルをディスクに書き出す
      FileOutputStream fos = new FileOutputStream(entry.getName());
      BufferedOutputStream dest = new BufferedOutputStream(fos, BUFFER);
      while ((count = zis.read(data, 0, BUFFER)) != -1) {
        dest.write(data, 0, count);
      }
      dest.flush();
      dest.close();
      zis.closeEntry();
    }
  } finally {
    zis.close();
  }
}
```
::

## 違反コード (`getSize()`)

この違反コード例では、展開処理を始める前に、`ZipEntry.getSize()` を使って展開後のファイルサイズを確認している。しかし、zip ファイル中のファイルサイズは改変されている可能性があるため、`getSize()` で得られる値は信用できない。

::code-block{quality="bad"}
``` java
static final int BUFFER = 512;
static final int TOOBIG = 0x6400000; // 100MB
// ...

public final void unzip(String filename) throws java.io.IOException{
  FileInputStream fis = new FileInputStream(filename);
  ZipInputStream zis = new ZipInputStream(new BufferedInputStream(fis));
  ZipEntry entry;
  try {
    while ((entry = zis.getNextEntry()) != null) {
      System.out.println("Extracting: " + entry);
      int count;
      byte data[] = new byte[BUFFER];
      // ファイルサイズが制限値を超えなければファイルをディスクに書き出す
      if (entry.getSize() > TOOBIG ) {
         throw new IllegalStateException("File to be unzipped is huge.");
      }
      if (entry.getSize() == -1) {
         throw new IllegalStateException("File to be unzipped might be huge.");
      }
      FileOutputStream fos = new FileOutputStream(entry.getName());
      BufferedOutputStream dest = new BufferedOutputStream(fos, BUFFER);
      while ((count = zis.read(data, 0, BUFFER)) != -1) {
        dest.write(data, 0, count);
      }
      dest.flush();
      dest.close();
      zis.closeEntry();
    }
  } finally {
    zis.close();
  }
}
```
::

**Acknowledgement:** このコードの脆弱性は、Giancarlo Pellegrino (the Technical University of Darmstadt in Germany) および Davide Balzarotti (EURECOM in France) によって指摘された。

## 適合コード

以下の適合コードでは、zip アーカイブ内の各エントリについて、展開を行う前にファイル名を検証し、ファイル名が不正なものであった場合には展開処理全体を中止している。ファイル名が不正なものだけ展開をスキップする、あるいは安全な場所に展開する、というやり方もあるだろう。

`while` ループの中では、各エントリの展開後のサイズを確認しており、そのサイズが大き過ぎる場合には例外をスローしている(ここでは約100MBを上限としている)。zip アーカイブに含まれるファイルサイズは信頼できないため、`ZipEntry.getSize()` メソッドは使っていない。さらに zip アーカイブに含まれるエントリ数もチェックしており、その数が1024を超える場合には例外をスローしている。

::code-block{quality="good"}
``` java
static final int BUFFER = 512;
static final long TOOBIG = 0x6400000; // ファイルサイズの上限, 100MB
static final int TOOMANY = 1024;      // エントリ数の上限
// ...

private String validateFilename(String filename, String intendedDir)
      throws java.io.IOException {
  File f = new File(filename);
  String canonicalPath = f.getCanonicalPath();

  File iD = new File(intendedDir);
  String canonicalID = iD.getCanonicalPath();

  if (canonicalPath.startsWith(canonicalID)) {
    return canonicalPath;
  } else {
    throw new IllegalStateException("File is outside extraction target directory.");
  }
}

public final void unzip(String filename) throws java.io.IOException {
  FileInputStream fis = new FileInputStream(filename);
  ZipInputStream zis = new ZipInputStream(new BufferedInputStream(fis));
  ZipEntry entry;
  int entries = 0;
  long total = 0;
  try {
    while ((entry = zis.getNextEntry()) != null) {
      System.out.println("Extracting: " + entry);
      int count;
      byte data[] = new byte[BUFFER];
      // ファイル名が不正でないこととファイルサイズが大き過ぎないことを
      // 確認してファイルをディスクに書き出す
      String name = validateFilename(entry.getName(), ".");
      if (entry.isDirectory()) {
        System.out.println("Creating directory " + name);
        new File(name).mkdir();
        continue;
      }
      FileOutputStream fos = new FileOutputStream(name);
      BufferedOutputStream dest = new BufferedOutputStream(fos, BUFFER);
      while (total + BUFFER <= TOOBIG && (count = zis.read(data, 0, BUFFER)) != -1) {
        dest.write(data, 0, count);
        total += count;
      }
      dest.flush();
      dest.close();
      zis.closeEntry();
      entries++;
      if (entries > TOOMANY) {
        throw new IllegalStateException("Too many files to unzip.");
      }
      if (total + BUFFER > TOOBIG) {
        throw new IllegalStateException("File being unzipped is too big.");
      }
    }
  } finally {
    zis.close();
  }
}
```
::

## リスク評価

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| IDS04-J | 低 | 中 | 不可 | 不可 | **P2** | **L3** |

## 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [The Checker Framework](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/the-checker-framework/) | 2.1.3 | **Tainting Checker** | Trust and security errors (see Chapter 8) |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S5042](https://rules.sonarsource.com/java/RSPEC-5042)** | [Expanding archive files is security-sensitive](https://rules.sonarsource.com/java/RSPEC-5042) |

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](https://cwe.mitre.org/) | [CWE-409](https://cwe.mitre.org/data/definitions/409.html), Improper Handling of Highly Compressed Data (Data Amplification) |
| [Secure Coding Guidelines for Java SE, Version 5.0](https://www.oracle.com/technetwork/java/seccodeguide-139067.html) | Guideline 1-1 / DOS-1: Beware of activities that may use disproportionate resources |

## 関連する脆弱性

| 脆弱性 | 説明 |
| --- | --- |
| Zip Slip | Zip Slip は、アーカイブファイルの展開処理におけるディレクトリトラバーサルの脆弱性である。アーカイブファイル中のファイルパスを検証しないまま出力先ファイルパスとして使用しているため、想定しているディレクトリの外にファイルを展開し、例えば既存のシステムファイルを上書きしてしまう可能性がある。すなわち、細工した zip ファイルを展開させることで既存の実行ファイルを上書きし、被害者のシステム上で実行させるという攻撃が可能になる。Snyk は、この脆弱性について関係者との間で事前に調整を行い、2018年6月5日に一般公表した([https://snyk.io/blog/zip-slip-vulnerability/](https://snyk.io/blog/zip-slip-vulnerability/))。 |

## 実装の詳細 (Android)

このルールに関連する事例として、[Android Master Key vulnerability](https://media.blackhat.com/us-13/US-13-Forristal-Android-One-Root-to-Own-Them-All-Slides.pdf) (`ZipEntry` の使用に関連した脆弱性) と、中国の研究者が発見した[別の攻撃手法](http://blog.sina.com.cn/s/blog_be6dacae0101bksm.html)がある。

## 参考文献

|  |  |
| --- | --- |
| \[[Mahmoud 2002](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Mahmoud02)] | [Compressing and Decompressing Data Using Java APIs](http://java.sun.com/developer/technicalArticles/Programming/compression/) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [IDS04-J. Safely extract files from ZipInputStream](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part06.html) LiveLesson |

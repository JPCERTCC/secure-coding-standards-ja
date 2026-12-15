---
title: "SER13-J. デシリアライズするデータは悪質なものという前提で処理する"
description: ""
legacy: true
lastUpdatedDate: "2026-07-14"
---

`Serializable` なクラスにおいて、そのオブジェクトがデシリアライズされるときに呼び出される `Serializable.readObject()` メソッドはオーバーロード可能である。`readObject()` メソッドと `readResolve()` メソッドでは、受け取ったシリアライズデータは細工されているものと想定して処理を行うべきである。デシリアライズされるオブジェクトが信頼できるクラスのもののみであることを、あらかじめ用意したホワイトリストで保証していないかぎり、潜在的に危険な操作を行うことは避けるべきである。ホワイトリストによるチェックなしにデシリアライズが行われている場合、潜在的に危険な操作を行うことはこのルールに違反する。

これは「[SER12-J. 信頼できないクラスの復元はしない](/sei-cert-oracle-coding-standard-for-java/rules/serialization-ser/ser12-j)」と対をなすルールである。SER12-J では、危険な操作を行うクラスがないことを、デシリアライズを行う前に確認することを要請している。SER13-J では、デシリアライズされるすべてのクラスに対して、デシリアライズされる際に危険な操作を行わないことを要請している。SER12-J と SER13-J どちらも、デシリアライズに関する脆弱性を防ぐための対策である。これらの脆弱性を作りこんでいないことを保証するには、

- (1) システム中のすべてのコードが SER12-J に適合している、あるいは
- (2) システム中のすべてのコードが SER13-J に適合している

のどちらかが実現されていればよい。しかし、実際に使われているコードの多くは両方のルールに違反している。CERT コーディングスタンダードとしては、両方のルールに適合することを要請する。

SER13-J への適合性という観点では、`ObjectInputStream` がホワイトリストを持っている場合、クラス *C* の `readObject` メソッドや `readResolve` メソッドが呼び出されるのはクラス *C* がホワイトリストに含まれている場合のみ、と仮定してよいものとする。言い換えると、クラス *C* はホワイトリストに自分が含まれているかどうかをチェックしなくてもよい。ホワイトリストがあることだけをチェックすればよいということだ。この仮定をおくことにより、ホワイトリストの冗長なチェックを省くことができ、また、ホワイトリストの様々な実装方法を許容することができる。

## 違反コード

次に示す違反コード例では、クラス `OpenedFile` がデシリアライズされる際ファイルをオープンしている。多くの OS ではひとつのプロセスがオープンできるファイルの数には上限があり、しかも、この上限はそれほど大きな数字ではない(例えば 1024 まで、など)。したがって、`OpenedFile` オブジェクトのリストをデシリアライズしていく状況では、デシリアライズされた `OpenedFile` オブジェクトが適切にガベージコレクションされない限り、オープンできるファイル数の上限に達して問題が発生する可能性がある。

::code-block{quality="bad"}
``` java
import java.io.*;

class OpenedFile implements Serializable {
  String filename;
  BufferedReader reader;

  public OpenedFile(String _filename)
        throws FileNotFoundException {
    filename = _filename;
    init();
  }

  private void init() throws FileNotFoundException {
    reader = new BufferedReader(new FileReader(filename));
  }
    
  private void writeObject(ObjectOutputStream out)
          throws IOException {
    out.writeUTF(filename);
  }

  private void readObject(ObjectInputStream in)
          throws IOException, ClassNotFoundException {
    filename = in.readUTF();
    init();
  }
}
```
::

## 適合コード

次に示す適合コードでは、デシリアライズ処理がホワイトリストで保護されていない場合、`readObject()` メソッドが例外をスローする。これは、SER12-J の適合コードの手法と対になるものである。SER12-J の適合コードでは、`ObjectInputStream` のサブクラスを作成し、デシリアライズ処理を行うコードをカスタマイズした。このサブクラスでは、`resolveClass()` メソッドをオーバーライドし、デシリアライズされるオブジェクトたちの属するクラスがホワイトリストに指定されていることを、`readObject()` メソッドが呼ばれる**前に**チェックするのであった。これに対して以下の適合コードでは、`readObject()` メソッドの**中で**、ホワイトリストの存在をチェックしている。

::code-block{quality="good"}
``` java
import java.io.*;
import java.lang.reflect.*;
 
class OpenedFile implements Serializable {
  String filename;
  BufferedReader reader;

  public OpenedFile(String _filename)
          throws FileNotFoundException {
    filename = _filename;
    init();
  }

  private void init() throws FileNotFoundException {
    reader = new BufferedReader(new FileReader(filename));
  }
     
  private void writeObject(ObjectOutputStream out)
          throws IOException {
    out.writeUTF(filename);
  }

  private void readObject(ObjectInputStream in)
          throws IOException, ClassNotFoundException {
    boolean hasWhitelist = false;
    try {
        in.getClass().getDeclaredField("whitelist");
        hasWhitelist = true;
    } catch (ReflectiveOperationException e) {}
    if (!hasWhitelist) {
      throw new SecurityException("Deserialization without a whitelist is disallowed for class " +
                                  this.getClass().getName() + ".");
    }
    filename = in.readUTF();
    init();
  }
}
```
::

## 適合コード

次に示す適合コードでは、潜在的に危険な操作をデシリアライズ処理の外に移動している。このクラスを使う場合には、デシリアライズ処理の後に明示的に `init()` を呼び出す必要がある。

::code-block{quality="good"}
``` java
import java.io.*;
 
class OpenedFile implements Serializable {
  String filename;
  BufferedReader reader;
  boolean isInitialized;

  public OpenedFile(String _filename) {
    filename = _filename;
    isInitialized = false;
  }

  public void init() throws FileNotFoundException {
    reader = new BufferedReader(new FileReader(filename));
    isInitialized = true;
  }
     
  private void writeObject(ObjectOutputStream out)
          throws IOException {
    out.writeUTF(filename);
  }

  private void readObject(ObjectInputStream in)
          throws IOException, ClassNotFoundException {
    filename = in.readUTF();
    isInitialized = false;
  }
}
```
::

## リスク評価

このルールに違反したときの深刻度は「潜在的に危険な操作」がどのようなものかに依存する。危険性の低い操作しか行っていない場合、運用妨害(DoS)攻撃が可能になる程度で済むかもしれない。一方、もっと危険な状況として、例えば外部から受け取った入力を(直接あるいはリフレクションを通じて) `Runtime.exec` の引数として使っている場合などは、遠隔からのコード実行が行われる可能性がある。

| ルール | 深刻度 | 可能性 | 修正コスト | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- |
| SER13-J | 高 | 高 | 高 | **P9** | **L2** |

## 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [ysoserial](https://github.com/frohoff/ysoserial) |  |  | このルールに違反しているかどうかを確認する攻撃コードを作成する際の参考になる |

## 関連ガイドライン

|  |  |
| --- | --- |
| [MITRE CWE](https://cwe.mitre.org/) | [CWE-502](https://cwe.mitre.org/data/definitions/502.html), Deserialization of Untrusted Data |

## 参考文献

|  |  |
| --- | --- |
| \[[API 2014](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-API14)] | [インタフェース Serializable](https://docs.oracle.com/javase/jp/8/docs/api/java/io/Serializable.html) |
|  | [http://foxglovesecurity.com/2015/11/06/what-do-weblogic-websphere-jboss-jenkins-opennms-and-your-application-have-in-common-this-vulnerability/](http://foxglovesecurity.com/2015/11/06/what-do-weblogic-websphere-jboss-jenkins-opennms-and-your-application-have-in-common-this-vulnerability/) |
| \[[CVE 2011](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-CVE11)] | [CVE-2011-2894<br />](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2011-2894)[CVE-2015-3253](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-3253) |

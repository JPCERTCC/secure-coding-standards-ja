---
title: "IDS00-J. SQL インジェクションを防ぐ"
description: ""
legacy: true
lastUpdatedDate: "2026-01-27"
tags:
  - android-implementation-detail-java
  - dos
  - draft
  - android
  - cwe-79
  - ids
  - analyzable
  - rule
---

SQLインジェクションの脆弱性は、信頼できない入力源からの入力を使って SQL クエリを組み立てている場合に発生する。クエリを改変されることにより、データベースの情報漏えいやデータ改変につながる恐れがある。SQLインジェクションを防ぐには、パラメタ化クエリやストアドプロシージャによってデータの無害化および信頼できない入力値の検証を行うことが最も有効である。

次の場合について考えてみよう。システムはユーザを認証するために次のようなクエリを SQL データベースに対して発行する。クエリの結果が空でなければ認証成功、空であれば認証失敗とする。

``` java
SELECT * FROM db_user WHERE username='<USERNAME>' AND
                            password='<PASSWORD>'
```

一方、攻撃者は `<USERNAME>` や `<PASSWORD>` の部分を任意の文字列に置き換えることができるとする。この場合、`<USERNAME>` の部分に次のような文字列を与えることで、ユーザ認証を回避することが可能である。

``` java
validuser' OR '1'='1
```

認証を行うコードは次のようなクエリを構築する:

``` java
SELECT * FROM db_user WHERE username='validuser' OR '1'='1' AND password='<PASSWORD>'
```

`validuser` が実在する正規のユーザ名であれば、この `SELECT` 文は `validuser` のレコードをテーブルから選択する。`username='validuser'` の評価は真となるので、パスワードはチェックされない。つまり `OR` 以降の部分は評価されないということである。`OR` 以降の部分が SQL 言語の式として文法的に正しければ、攻撃者は `validuser` のレコードへのアクセスを許可される。

同様に、攻撃者は次のような `<PASSWORD>` を入力することもできる。

``` java
' OR '1'='1
```

この入力からは次のようなクエリがつくられる:

``` java
SELECT * FROM db_user WHERE username='<USERNAME>' AND password='' OR '1'='1'
```

`'1'='1'` は常に真なので、このクエリからはテーブル中のすべての行が出力される。ユーザ名とパスワードの検査は行われず、攻撃者は正しいユーザIDやパスワードを知らなくてもログインできてしまう。

## 違反コード

以下の違反コード例は、ユーザ認証を行うJDBCのコードを示している。パスワードは`char`型配列として渡され、データベースへの接続が作成され、パスワードがハッシュ化されている。

残念ながらこのコードは SQL インジェクション攻撃を許している。入力 `username` をサニタイズせずにそのまま SQL クエリに使っているため、攻撃者は `validuser' OR '1'='1` というような入力を与えることが可能だ。ちなみに `password` 引数は攻撃には使えない。`hashPassword()` 関数に渡されハッシュ値の計算に使われることで入力値の検証になっているためだ。

::code-block{quality="bad"}
``` java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

class Login {
  public Connection getConnection() throws SQLException {
    DriverManager.registerDriver(new
            com.microsoft.sqlserver.jdbc.SQLServerDriver());
    String dbConnection =
      PropertyManager.getProperty("db.connection");
    // 次のような値を保持する
    // "jdbc:microsoft:sqlserver://<HOST>:1433,<UID>,<PWD>"
    return DriverManager.getConnection(dbConnection);
  }

  String hashPassword(char[] password) {
    // パスワードのハッシュを作成する
  }

  public void doPrivilegedAction(String username, char[] password)
                                 throws SQLException {
    Connection connection = getConnection();
    if (connection == null) {
      // エラー処理
    }
    try {
      String pwd = hashPassword(password);

      String sqlString = "SELECT * FROM db_user WHERE username = '"
                         + username +
                         "' AND password = '" + pwd + "'";
      Statement stmt = connection.createStatement();
      ResultSet rs = stmt.executeQuery(sqlString);

      if (!rs.next()) {
        throw new SecurityException(
          "User name or password incorrect"
        );
      }

      // 認証されたので次の処理にすすむ
    } finally {
      try {
        connection.close();
      } catch (SQLException x) {
        // ハンドラへ処理を渡す
      }
    }
  }
}
```
::

## 違反コード (`PreparedStatement`)

JDBC ライブラリは SQL コマンドを組み立てる API を提供しており、信頼できないデータを無害化してくれる。`java.sql.PreparedStatement` クラスは入力文字列を適切にエスケープ処理するため、正しく利用すれば SQL インジェクション攻撃を防ぐことができる。このコード例では、`doPrivilegedAction()` メソッドを変更して `java.sql.Statement` に代えて `PreparedStatement` を使っているが、`username` をサニタイズせずに取り込んでいるため、SQL インジェクションが行われる可能性が残っている。

::code-block{quality="bad"}
``` java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

class Login {
  public Connection getConnection() throws SQLException {
    DriverManager.registerDriver(new
            com.microsoft.sqlserver.jdbc.SQLServerDriver());
    String dbConnection =
      PropertyManager.getProperty("db.connection");
    // Can hold some value like
    // "jdbc:microsoft:sqlserver://<HOST>:1433,<UID>,<PWD>"
    return DriverManager.getConnection(dbConnection);
  }

  String hashPassword(char[] password) {
    // Create hash of password
  }

  public void doPrivilegedAction(
    String username, char[] password
  ) throws SQLException {
    Connection connection = getConnection();
    if (connection == null) {
      // エラー処理
    }
    try {
      String pwd = hashPassword(password);
      String sqlString = "select * from db_user where username=" +
        username + " and password =" + pwd;
      PreparedStatement stmt = connection.prepareStatement(sqlString);

      ResultSet rs = stmt.executeQuery();
      if (!rs.next()) {
        throw new SecurityException("User name or password incorrect");
      }

     // 認証されたので次の処理にすすむ
    } finally {
      try {
        connection.close();
      } catch (SQLException x) {
        // ハンドラに処理を渡す
      }
    }
  }
}
```
::

## 適合コード (`PreparedStatement`)

この適合コードではパラメタ化クエリを使っている。パラメタ化クエリでは `?` 文字の部分に引数をはめこむことでクエリを構成する。このコードではさらに、`username` 引数の長さのチェックを行って、勝手な長さのユーザ名を入力されないようにしている。

::code-block{quality="good"}
``` java
public void doPrivilegedAction(
    String username, char[] password
  ) throws SQLException {
    Connection connection = getConnection();
    if (connection == null) {
      // Handle error
    }
    try {
      String pwd = hashPassword(password);

      // Validate username length
      if (username.length() > 8) {
        // Handle error
      }

      String sqlString =
        "select * from db_user where username=? and password=?";
      PreparedStatement stmt = connection.prepareStatement(sqlString);
      stmt.setString(1, username);
      stmt.setString(2, pwd);
      ResultSet rs = stmt.executeQuery();
      if (!rs.next()) {
        throw new SecurityException("User name or password incorrect");
      }

      // Authenticated; proceed
    } finally {
      try {
        connection.close();
      } catch (SQLException x) {
        // Forward to handler
      }
    }
  }
```
::

`PreparedStatement` クラスの `set*()` メソッドを使用して強固な型検査を行うこと。`set*()` メソッドを使うと入力が自動的にダブルクォーテーションでくくられるため、SQL インジェクションの脆弱性低減につながる。プリペアドステートメントはデータベースにデータを挿入するクエリにも使用すること。

## リスク評価

ユーザからの入力を無害化せずに処理したり保存したりすると、インジェクション攻撃につながる。

| ルール | 深刻度 | 可能性 | 自動検出 | 自動修正 | 優先度 | レベル |
| --- | --- | --- | --- | --- | --- | --- |
| IDS00-J | 高 | 高 | 可 | 不可 | **P18** | **L1** |

## 自動検出

| ツール | バージョン | チェッカー | 説明 |
| --- | --- | --- | --- |
| [The Checker Framework](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/the-checker-framework/) | 2.1.3 | **Tainting Checker** | Trust and security errors (see Chapter 8) |
| [CodeSonar](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/codesonar/) | 9.0p0 | **JAVA.IO.INJ.SQL** | SQL injection |
| [Coverity](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/coverity/) | 7.5 | **SQLI<br />FB.SQL_PREPARED_STATEMENT_GENERATED\_**<br />**FB.SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE** | Implemented |
| [Findbugs](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/findbugs/) | 1.0 | **SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE** | Implemented |
| [Fortify](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/fortify/) | 1.0 | **HTTP_Response_Splitting**<br />**SQL_Injection\_\_Persistence**<br />**SQL_Injection** | Implemented |
| [Klocwork](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/klocwork/) | 2025.2 | **SV.DATA.DB**<br />**SV.SQL**<br />**SV.SQL.DBSOURCE** | Implemented |
| [Parasoft Jtest](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/parasoft/) | 2024.2 | **CERT.IDS00.TDSQL** | Protect against SQL injection |
| [SonarQube](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/sonarqube/) | 9.9 | **[S2077](https://rules.sonarsource.com/java/RSPEC-2077)** **[S3649](https://rules.sonarsource.com/java/RSPEC-3649)** | [Executing SQL queries is security-sensitive](https://rules.sonarsource.com/java/RSPEC-2077) [SQL queries should not be vulnerable to injection attacks](https://rules.sonarsource.com/java/RSPEC-3649) |
| [SpotBugs](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-or-rec-cc-analyzers/spotbugs/) | 4.6.0 | **SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE**<br />**SQL_PREPARED_STATEMENT_GENERATED_FROM_NONCONSTANT_STRING** | Implemented |

## 関連する脆弱性

[CVE-2008-2370](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2008-2370) には、Apache Tomcat バージョン4.1.0から4.1.37、5.5.0から5.5.26、6.0.0から6.0.16に影響を与えた脆弱性について記述されている。この脆弱性は、`RequestDispatcher` が使用されている場合、Tomcat が URI からクエリ文字列を除去する前にパスの正規化を行うというもので、遠隔の攻撃者はリクエスト引数に `..` (ドット2つ)を含めることでディレクトリトラバーサル攻撃を行い、任意のファイルを読み取ることができた。

## 関連ガイドライン

|  |  |
| --- | --- |
| [SEI CERT C コーディングスタンダード](/sei-cert-c-coding-standard/) | [STR02-C. 複雑なサブシステムに渡すデータは無害化する](/sei-cert-c-coding-standard/recommendations/characters-and-strings-str/str02-c) |
| [SEI CERT Perl Coding Standard](https://cmu-sei.github.io/secure-coding-standards/sei-cert-perl-coding-standard/) | [IDS33-PL. Sanitize untrusted data passed across a trust boundary](https://cmu-sei.github.io/secure-coding-standards/sei-cert-perl-coding-standard/rules/input-validation-and-data-sanitization-ids/ids33-pl/) |
| [ISO/IEC TR 24772:2013](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-ISO/IECTR24772-2013) | Injection \[RST] |
| [MITRE CWE](http://cwe.mitre.org/) | [CWE-116](http://cwe.mitre.org/data/definitions/116.html), Improper Encoding or Escaping of Output |

## 実装の詳細 (Android)

このガイドラインでは、データベース接続の例として Microsoft SQL Server に接続するコード例を示しているが、Android では、データベース接続には SQLite の `DatabaseHelper` が使われる。Android アプリはネットワーク経由で信頼できないデータを受け取る可能性があるため、このガイドラインは Android アプリ開発にも適用可能である。

## 参考文献

|  |  |
| --- | --- |
| \[[OWASP 2005](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-OWASP05)] | [A Guide to Building Secure Web Applications and Web Services](http://sourceforge.net/projects/owasp/files/Guide/2.0.1/OWASPGuide2.0.1.pdf/download) |
| \[[OWASP 2007](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-OWASP07)] | [OWASP Top 10 for Java EE](https://www.owasp.org/images/8/89/OWASP_Top_10_2007_for_JEE.pdf) |
| \[[Seacord 2015](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-Seacord2015)] | ![Image result for video icon](https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR5qEGh3iWVRSYkilqOBtCNr8FE15PosscXUuQBpnw67nRbPOcCyQ) [IDS00-J. Prevent SQL Injection](https://www.safaribooksonline.com/library/view/secure-coding-rules/9780134031521/part03.html) LiveLesson |
| \[[W3C 2008](https://cmu-sei.github.io/secure-coding-standards/sei-cert-oracle-coding-standard-for-java/back-matter/rule-aa-references/#RuleAA.References-W3C08)] | Section 4.4.3, "Included If Validating" |

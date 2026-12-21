# Security Policy

## English

### Reporting a Vulnerability

If you find a vulnerability in any of the following parts of this repository, please report it through GitHub's [private vulnerability reporting](https://github.com/jpcertcc/secure-coding-standards-ja/security/advisories/new). Do not report it through issues, pull requests, or any other public channel.

- The website implementation
- The workflows on GitHub Actions
- The repository settings

Reports of the following are not accepted through this repository's private vulnerability reporting:

- Errors in the guidelines (rules and recommendations)
  - This includes compliant code examples that contain vulnerabilities.
  - Report these errors in a public issue as described in [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Vulnerabilities in dependencies themselves, such as Nuxt and Docus
  - Report them to the upstream project.
  - However, reports are accepted if the website is vulnerable because of how this repository uses the dependency.

### What to Include

Reports can be written in Japanese or English. Include as much of the following as possible:

- The affected page URL or file
- Steps to reproduce
- The impact
- A suggested fix

## 日本語

### 脆弱性の報告

このリポジトリの以下の部分に脆弱性を発見した場合は、GitHubの[private vulnerability reporting](https://github.com/jpcertcc/secure-coding-standards-ja/security/advisories/new)で報告してください。IssueやPull Requestなど、内容が公開される方法では報告しないでください。

- ウェブサイトの実装
- GitHub Actionsのワークフロー
- リポジトリの設定

このリポジトリのprivate vulnerability reportingでは、以下の報告は受け付けません。

- ガイドライン（ルールとレコメンデーション）の誤り
  - 適合コード例に脆弱性がある場合も含みます。
  - [`CONTRIBUTING.md`](CONTRIBUTING.md)に従って公開Issueで報告してください。
- NuxtやDocusなど、依存パッケージ自体の脆弱性
  - 依存先に報告してください。
  - ただし、このリポジトリでの使い方によってウェブサイトが脆弱になる場合は受け付けます。

### 報告内容

報告は日本語か英語で書き、可能な限り以下の内容を含めてください。

- 影響のあるページのURLまたはファイル
- 再現手順
- 影響
- 修正案

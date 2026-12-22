/*
.reference/に英語版と関連リポジトリをクローンし、英語版を最新にして、
関連リポジトリを英語版のpackage-lock.jsonが参照するバージョンのタグに合わせる。
繰り返し実行でき、英語版を更新したあとの合わせ直しにも使う。

関連リポジトリはGitHub Packagesで配布されており、認証なしではnpmで取得できないため、
gitのタグ（v<バージョン>）で合わせる。タグはdetached HEADでcheckoutする。

差分の確認に履歴は使うが、ファイルの中身は必要になるまで取得しない（--filter=blob:none）。
*/
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const REFERENCE_DIR = join(import.meta.dirname, '..', '.reference')
const ENGLISH_REPO = 'secure-coding-standards'
// 英語版のpackage-lock.jsonにあるパッケージ名と、そのリポジトリ名。
const RELATED_REPOS = [
  { packageName: '@cmu-sei/sds-documentation-site', repo: 'sds-documentation-site' },
  { packageName: '@cmu-sei/sei-design-system', repo: 'sei-design-system' },
]

interface PackageLock {
  packages: Record<string, { version?: string }>
}

function git(args: string[]): void {
  // .reference/<repo>/がリポジトリでないとき、親を探して本体のリポジトリを操作しないようにする。
  execFileSync('git', args, { stdio: 'inherit', env: { ...process.env, GIT_CEILING_DIRECTORIES: REFERENCE_DIR } })
}

function cloneIfMissing(repo: string): string {
  const dir = join(REFERENCE_DIR, repo)
  if (!existsSync(dir)) {
    git(['clone', '--filter=blob:none', `https://github.com/cmu-sei/${repo}.git`, dir])
  }
  return dir
}

const englishDir = cloneIfMissing(ENGLISH_REPO)
// .reference/は編集しないため、Fast Forwardできなければ止める。
git(['-C', englishDir, 'pull', '--ff-only'])

const lock = JSON.parse(readFileSync(join(englishDir, 'package-lock.json'), 'utf8')) as PackageLock

for (const { packageName, repo } of RELATED_REPOS) {
  const version = lock.packages[`node_modules/${packageName}`]?.version
  if (!version) {
    throw new Error(`英語版のpackage-lock.jsonに${packageName}がない。RELATED_REPOSを見直す。`)
  }
  const dir = cloneIfMissing(repo)
  git(['-C', dir, 'fetch', '--tags', '--quiet'])
  // タグがないとき、同名のパスのcheckoutと解釈されて成功しないよう、refとして指定する。
  git(['-C', dir, '-c', 'advice.detachedHead=false', 'checkout', '--quiet', '--detach', `refs/tags/v${version}`])
  console.log(`${repo}: v${version}`)
}

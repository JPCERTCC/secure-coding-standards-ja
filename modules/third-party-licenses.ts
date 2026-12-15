/*
クライアントに配信するコンテンツのライセンスを_nuxt/third-party-licenses.txtに出力する。

viteのbuild.licenseが拾わないものを、それぞれのリポジトリから補う。
- LICENSEファイルを含まないnpmパッケージ。viteの一覧では本文が空になる。
- @nuxt/iconがクライアントに同梱するアイコンデータ。.nuxt/内のテンプレートから読まれるため、
  node_modulesの外とみなされて一覧に載らない。各HTMLにもCSSとして埋め込まれる。

ライセンスファイルは取得したら.third-party-licenses/にキャッシュし、読むたびにSHA-256で照合する。
CI/CD環境ではキャッシュが残らないが、問題ない。
LICENSESを更新してキャッシュと一致しなくなれば、取得し直す。
待ち時間がビルド時間に加わらないよう、取得はクライアントのバンドルと並行して進める。
.third-party-licenses/に同じ内容のファイルを配置すれば、一度も取得できない環境でも動作する。

あわせて、OFLの本文を添えずに配信しないよう、
OG画像のプリレンダリングにだけ使うnuxt-og-imageのフォントを出力から除く。
DocusがogImage.zeroRuntimeを有効にしており、公開後は参照されない。

ライセンスの表示が欠けたり古くなったりしたまま公開しないよう、次の場合はビルドを止める。
- viteが一覧を出力しない。
- @nuxt/iconが同梱するアイコンセットを特定できない。
- CUSTOM_ICONSにないカスタムコレクションのアイコンを同梱する。
- 本文のないパッケージがLICENSESにない。
- SHA-256が一致するキャッシュがなく、取得もできない。
- 取得したライセンスファイルのSHA-256が一致しない。
- LICENSESの項目を確かめたときとバージョンが違う。
- 使われないLICENSESの項目や、同梱されないCUSTOM_ICONSの項目がある。
- nuxt-og-imageのフォントの出力先が見つからない。

DEPENDS(vite, @nuxt/icon, docus, nuxt-og-image): viteのbuild.licenseの出力、@nuxt/iconのクライアントバンドル、Docusのアイコンの設定、
nuxt-og-imageのフォントの出力先に依存する。変化の多くは上記の条件でビルドを止めて知らせるが、
フォントが他のディレクトリにも出力されるようになった場合と、CUSTOM_ICONSに登録したアイコンの中身の変化は検出できない。
*/
import { createHash, randomUUID } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { addVitePlugin, defineNuxtModule } from 'nuxt/kit'
import type { Plugin } from 'vite'

// viteのbuild.licenseが出力するJSONの要素。
interface LicenseEntry {
  name: string
  version: string
  identifier?: string
  text?: string
}

// フッター（AppFooterLeft.vue）からリンクしている。
const TXT_FILE = '_nuxt/third-party-licenses.txt'
// viteにはJSONで出力させ、補ってからTXT_FILEに書き換える。
const JSON_FILE = '_nuxt/third-party-licenses.json'
const ICON_CLIENT_BUNDLE = 'nuxt-icon-client-bundle.mjs'
const OG_FONTS_DIR = '_og-static-fonts'
// viteと同じ判定。
const LICENSE_FILE = [/^license/i, /^licence/i, /^copying/i]
// rootDirからの相対パス。.gitignoreで除外している。
const LOCAL_LICENSES_DIR = '.third-party-licenses'
const FETCH_TIMEOUT_MS = 30_000

// identifierはpackage.jsonにlicenseがないときに補う。
type License = { version: string, identifier?: string, url: string, sha256: string }
// 重複したキーや誤ったプロパティを型検査で検出するため、オブジェクトリテラルから作る。
const LICENSES = new Map<string, License>(
  Object.entries({
    'docus': {
      version: '5.15.1',
      url: 'https://raw.githubusercontent.com/nuxt-content/docus/6c32364a0ac427416d0edec747227406b08aa30e/LICENSE',
      sha256:
        '39332e0145b0d5352afe297db7fe3b404a9eee55b95ab13ce61d040cd882224e',
    },
    'vaul-vue': {
      version: '0.4.1',
      identifier: 'MIT',
      url: 'https://raw.githubusercontent.com/unovue/vaul-vue/1b1f6dfdba6a775410508884097443d35c9a8690/LICENSE',
      sha256:
        'ba02930e278b4ed6b564150a261b50319b5cef2a965b7470ae13498ece835944',
    },
    // 3.53.0-build1のタグにはなく、後の#180でdistに含めるために追加された。
    '@sqlite.org/sqlite-wasm': {
      version: '3.53.0-build1',
      url: 'https://raw.githubusercontent.com/sqlite/sqlite-wasm/ccbb81134a3b5a824f8a3cc3c5d8edd6e799ab5a/LICENSE.md',
      sha256:
        '0e477752267338eb6349017ec47b3caaad78323df6a31f165b46a95d20b9811e',
    },
    // @iconify-json/lucideはlucide-iconsのバージョンと対応しないため、LICENSEの最終更新コミットを指す。
    '@iconify-json/lucide': {
      version: '1.2.166',
      url: 'https://raw.githubusercontent.com/lucide-icons/lucide/e715245d62667c800e7f54c94b1b023692e900a3/LICENSE',
      sha256:
        'b495047bd93a9b06913511076f504daba17d5bbeb3e0650f3bb53a4220329c57',
    },
    // @iconify-json/simple-iconsはsimple-iconsのバージョンと対応しないため、LICENSE.mdの最終更新コミットを指す。
    // CC0は表示を求めないが、商標の権利は放棄しないという条項を含むため、ほかと同様に本文を載せる。
    '@iconify-json/simple-icons': {
      version: '1.2.107',
      url: 'https://raw.githubusercontent.com/simple-icons/simple-icons/03a4a38d87e98cfb272de25f63b4c26d0b40a2be/LICENSE.md',
      sha256:
        '9046848b63a5c92bff14e4accca80bd987e0623b74adf9226ce5198d312b79d5',
    },
  } satisfies Record<string, License>),
)

// 一覧に別に載せないカスタムコレクションのアイコン。提供元のパッケージの一部として扱う。
// DocusがclientBundle.includeCustomCollectionsを有効にしており、使わないアイコンも同梱される。
// Docusはこのリポジトリのapp/assets/icons/も同じcustomに登録するため、プレフィックスでは提供元を区別できない。
const CUSTOM_ICONS = new Set([
  // node_modules/docus/app/assets/icons/にあるNucleoのアイコンで、Docusに同梱された範囲で使うことは問題ない。
  'custom:ai',
])

export default defineNuxtModule({
  meta: { name: 'third-party-licenses' },
  setup(_options, nuxt) {
    const localLicensesDir = join(nuxt.options.rootDir, LOCAL_LICENSES_DIR)
    const require = createRequire(join(nuxt.options.rootDir, 'package.json'))

    const client = (nuxt.options.vite.$client ||= {});
    (client.build ||= {}).license = { fileName: JSON_FILE }

    const iconPrefixes = new Set<string>()
    const customIcons = new Set<string>()
    // テンプレート名が変わると何も検出されず、アイコンが黙って一覧から漏れるため、読めたかを記録する。
    let iconClientBundleFound = false
    // パッケージ名からライセンス本文の取得へ。
    const prefetched = new Map<string, Promise<string>>()

    const plugin: Plugin = {
      name: 'third-party-licenses',
      apply: 'build',
      buildStart() {
        // 同じプロセスで再びビルドしたとき、前回の検出結果が残らないようにする。
        iconPrefixes.clear()
        customIcons.clear()
        iconClientBundleFound = false
        // どの項目が使われるかはバンドルが終わるまで分からないため、すべて取得する。
        // 使われない項目はgenerateBundleでエラーにするため、無駄な取得は残らない。
        prefetched.clear()
        // フックを抜けた後もthis.warnを呼べる。
        const warn = (message: string) => {
          this.warn(message)
        }
        for (const [name, license] of LICENSES) {
          const promise = loadLicense(name, license, localLicensesDir, warn)
          // 結果を待たない項目の失敗を、未処理のrejectionとして扱わせない。
          promise.catch(() => { })
          prefetched.set(name, promise)
        }
      },
      transform: {
        // rolldownがすべてのモジュールでJSのフックを呼ばないよう、対象を絞る。
        filter: { id: /nuxt-icon-client-bundle\.mjs$/ },
        handler(code) {
          iconClientBundleFound = true
          // 同梱するアイコンがなければ、@nuxt/iconは空のinitだけを出力する。
          if (/export function init\(\)\s*\{\s*\}/.test(code)) return
          // @nuxt/iconはアイコンデータをJSON.parse("...")の文字列リテラルとして埋め込む。
          const literal = code.match(/JSON\.parse\(("(?:[^"\\]|\\.)*")\)/)?.[1]
          if (!literal) {
            return this.error(
              `${ICON_CLIENT_BUNDLE}からアイコンセットを読み取れない。@nuxt/iconの出力形式が変わった可能性がある。`,
            )
          }
          let collections: unknown
          try {
            collections = JSON.parse(JSON.parse(literal) as string)
          }
          catch {
            // collectionsが空になり以下でエラーになる。
          }
          if (!Array.isArray(collections)) {
            return this.error(
              `${ICON_CLIENT_BUNDLE}のアイコンセットを解析できない。@nuxt/iconの出力形式が変わった可能性がある。`,
            )
          }
          // 後から登録されたモジュールが追加した分も含めるため、ここで読む。
          const customIconPrefixes = new Set(
            (
              nuxt.options as {
                icon?: { customCollections?: { prefix: string }[] }
              }
            ).icon?.customCollections?.map(c => c.prefix),
          )
          for (const { prefix, icons, aliases } of collections as {
            prefix?: string
            icons?: Record<string, unknown>
            aliases?: Record<string, unknown>
          }[]) {
            if (!prefix) continue
            if (!customIconPrefixes.has(prefix)) {
              iconPrefixes.add(prefix)
              continue
            }
            for (const name of [
              ...Object.keys(icons ?? {}),
              ...Object.keys(aliases ?? {}),
            ]) {
              customIcons.add(`${prefix}:${name}`)
            }
          }
        },
      },
      generateBundle: {
        order: 'post',
        async handler(_outputOptions, bundle) {
          const asset = bundle[JSON_FILE]
          // フッターのリンクが404のまま公開されないよう、ビルドを止める。
          if (asset?.type !== 'asset')
            return this.error(`${JSON_FILE}が出力されていない。`)
          delete bundle[JSON_FILE]
          const entries = JSON.parse(
            typeof asset.source === 'string'
              ? asset.source
              : new TextDecoder().decode(asset.source),
          ) as LicenseEntry[]

          if (!iconClientBundleFound) {
            return this.error(
              `${ICON_CLIENT_BUNDLE}が読み込まれていない。@nuxt/iconの出力形式が変わった可能性がある。`,
            )
          }
          for (const prefix of iconPrefixes) {
            const name = `@iconify-json/${prefix}`
            // クライアントのコードがパッケージを直接読み込んでいれば、viteの一覧に既にある。
            if (entries.some(e => e.name === name)) continue
            let pkgPath: string
            try {
              pkgPath = require.resolve(`${name}/package.json`)
            }
            catch {
              return this.error(
                `${name}が見つからない。@nuxt/iconが同梱するアイコンのライセンスを確かめられない。`,
              )
            }
            const pkg = require(pkgPath) as {
              version?: string
              license?: string
            }
            entries.push({
              name,
              version: pkg.version ?? '0.0.0',
              // viteと同じく、空のlicenseは識別子なしとして扱い、LICENSESのidentifierで補えるようにする。
              identifier: pkg.license?.trim() || undefined,
              text: readLicenseFile(dirname(pkgPath)),
            })
          }

          const used = new Set<string>()
          // Promise.allは結果を入力の順に返すため、エラーの並びが取得の完了順に左右されない。
          const results = await Promise.all(
            entries.map(async (entry): Promise<string | undefined> => {
              const license = LICENSES.get(entry.name)
              if (entry.text || !license) return
              used.add(entry.name)
              // viteは空白だけのlicenseを空文字列の識別子にする。
              entry.identifier ||= license.identifier
              // URLはバージョンを固定しているため、照合が通っても古い本文を載せてしまう。
              if (entry.version !== license.version)
                return `${entry.name}のバージョンが${license.version}から${entry.version}に変わった。本文を確かめ、LICENSESを更新する。`
              try {
                entry.text = await prefetched.get(entry.name)!
              }
              catch (e) {
                return (e as Error).message
              }
            }),
          )
          const errors = [...new Set(results.filter(r => r !== undefined))]
          // LICENSESにある項目の失敗は、上で理由を示している。
          const missing = entries
            .filter(e => !e.text && !LICENSES.has(e.name))
            .map(e => `${e.name}@${e.version}`)
          if (missing.length) {
            errors.push(
              `ライセンスの本文がない。LICENSESに登録する：${missing.join(', ')}`,
            )
          }
          // 依存から外れたか、パッケージがLICENSEを同梱するようになった。
          const unused = [...LICENSES.keys()].filter(name => !used.has(name))
          if (unused.length) {
            errors.push(
              `使われないLICENSESの項目がある。LICENSESから削除する：${unused.join(', ')}`,
            )
          }
          const unknownIcons = [...customIcons].filter(
            icon => !CUSTOM_ICONS.has(icon),
          )
          if (unknownIcons.length) {
            errors.push(
              `CUSTOM_ICONSにないカスタムコレクションのアイコンを同梱する。ライセンスを確かめ、CUSTOM_ICONSに登録する：${unknownIcons.join(', ')}`,
            )
          }
          // Docusがアイコンを削除したか、名前を変えた。
          const unbundledIcons = [...CUSTOM_ICONS].filter(
            icon => !customIcons.has(icon),
          )
          if (unbundledIcons.length) {
            errors.push(
              `同梱されないCUSTOM_ICONSの項目がある。CUSTOM_ICONSから削除する：${unbundledIcons.join(', ')}`,
            )
          }
          // 失敗をまとめて示すため、すべての取得を待ってから止める。
          if (errors.length) this.error(errors.join('\n'))

          // viteと同じく「名前@バージョン」の順に並べる。
          const key = (e: LicenseEntry) => `${e.name}@${e.version}`
          entries.sort((a, b) =>
            key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0,
          )
          this.emitFile({
            type: 'asset',
            fileName: TXT_FILE,
            source: toTxt(entries),
          })
        },
      },
    }
    addVitePlugin(plugin, { server: false })

    nuxt.hook('nitro:init', (nitro) => {
      if (!nitro.options.static) return
      // プリレンダリングはこのフォントを出力先から読む。その後のNitroのビルドで
      // nuxt-og-imageが再びコピーするため、ビルドの完了後に消す。
      // nuxt-og-imageは同梱のフォントを常にコピーするため、見つからなければ出力先が変わっている。
      nitro.hooks.hook('compiled', async () => {
        const dir = join(nitro.options.output.publicDir, OG_FONTS_DIR)
        try {
          await rm(dir, { recursive: true })
        }
        catch (e) {
          if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
          throw new Error(
            `${dir}が見つからない。nuxt-og-imageのフォントの出力先が変わった可能性がある。`, { cause: e },
          )
        }
      })
    })
  },
})

// viteのfindLicenseFileと同じく、ディレクトリ直下のLICENSEなどを読む。
function readLicenseFile(dir: string): string | undefined {
  const file = readdirSync(dir).find(f =>
    LICENSE_FILE.some(re => re.test(f)),
  )
  return file ? readFileSync(join(dir, file), 'utf-8').trim() : undefined
}

// SHA-256が一致するローカルのファイルを優先し、なければ取得してキャッシュする。
async function loadLicense(
  name: string,
  { url, sha256 }: { url: string, sha256: string },
  localLicensesDir: string,
  warn: (message: string) => void,
): Promise<string> {
  const localPath = join(localLicensesDir, name)
  // 取得にも失敗したときに、ローカルのファイルを使わなかった理由として示す。
  let localProblem: string | undefined
  try {
    const bytes = await readFile(localPath)
    const actual = sha256Hex(bytes)
    if (actual === sha256) return decodeLicense(bytes)
    localProblem = `${localPath}のSHA-256が${sha256}ではなく${actual}だった`
  }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT')
      localProblem = `${localPath}を読み取れない（${String(e)}）`
  }

  let bytes: Uint8Array
  try {
    bytes = await fetchLicense(url)
  }
  catch (e) {
    throw new Error(
      localProblem
        ? `${localProblem}。${(e as Error).message}。${url}と同じ内容に置き換える。`
        : `${(e as Error).message}。取得できない環境なら、同じ内容を${localPath}に置く。`, { cause: e },
    )
  }
  const actual = sha256Hex(bytes)
  if (actual !== sha256) {
    throw new Error(
      `${url}のSHA-256が${sha256}ではなく${actual}だった。本文を確かめ、LICENSESを更新する。`,
    )
  }
  await writeCache(localPath, bytes, warn)
  return decodeLicense(bytes)
}

async function fetchLicense(url: string): Promise<Uint8Array> {
  let res: Response
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
  }
  catch (e) {
    throw new Error(`${url}を取得できない（${String((e as Error).cause ?? e)}）`, { cause: e })
  }
  if (!res.ok) throw new Error(`${url}を取得できない（HTTP ${String(res.status)}）`)
  try {
    return new Uint8Array(await res.arrayBuffer())
  }
  catch (e) {
    throw new Error(`${url}の本文を読み取れない（${String(e)}）`, { cause: e })
  }
}

// 本文は取得できているため、失敗してもビルドは止めない。
// 並行するビルドが書きかけのファイルを読まないよう、一時ファイルからリネームする。
async function writeCache(
  path: string,
  bytes: Uint8Array,
  warn: (message: string) => void,
): Promise<void> {
  const tmp = `${path}.${randomUUID()}.tmp`
  try {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(tmp, bytes)
    await rename(tmp, path)
  }
  catch (e) {
    await rm(tmp, { force: true }).catch(() => { })
    warn(`${path}にキャッシュできない（${String(e)}）。次のビルドでも取得する。`)
  }
}

function sha256Hex(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}

function decodeLicense(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes).trim()
}

// 本文にはMarkdownの記法を含むものがあり、Markdownとして出力すると一覧の見出しと混ざるため、
// viteのMarkdown出力の文言を保ったまま、見出しを区切り線に置き換えたプレーンテキストにする。
const SEPARATOR = '-'.repeat(80)

function toTxt(entries: LicenseEntry[]): string {
  if (!entries.length) {
    return 'Licenses\n\nThe app does not bundle any dependencies with licenses.\n'
  }
  let text
    = 'Licenses\n\nThe app bundles dependencies which contain the following licenses:\n'
  for (const { name, version, identifier, text: body } of entries) {
    text += `\n${SEPARATOR}\n${name} - ${version}${identifier ? ` (${identifier})` : ''}\n${SEPARATOR}\n`
    if (body) text += `\n${body}\n`
  }
  return text
}

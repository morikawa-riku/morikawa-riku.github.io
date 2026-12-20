# ポートフォリオサイト

GitHub Pages でそのまま公開できる静的サイトです（ビルド不要）。

## 内容の編集
`assets/js/data.js` だけを編集してください。トップページと全サブページに反映されます。
画面上の黄色い「要入力」表示は、data.js の `【要入力】` の箇所です。

## 画像の置き場所
| パス | 内容 | 推奨サイズ |
|---|---|---|
| `assets/images/hero.jpg` | メインビジュアル背景 | 2400×1400px |
| `assets/images/hero-portrait.png` | メインビジュアル人物（背景透過） | 1000×1250px |
| `assets/images/profile.jpg` | プロフィール写真 | 960×1200px |
| `assets/images/works/01.jpg` 〜 | 実績サムネイル（data.js の image 名） | 1200×750px |
| `assets/images/ogp.png` | SNS共有用画像 | 1200×630px |
| `favicon.ico` | ファビコン | 32×32px |
| `assets/icons/icon-180.png` | スマホのホーム画面アイコン | 180×180px |

画像が無い場合は、グラデーションの仮表示になります。

## ページ構成
- `/` トップ（全情報をスクロールで閲覧）
- `/profile/` `/skills/` `/works/` `/career/` `/contact/`
- `/works/detail.html?id=01` 実績詳細

## ローカル確認
```bash
python3 -m http.server 8765 --directory portfolio
```

## 公開（GitHub Pages）
1. このフォルダの中身をリポジトリのルートに置いて push
2. GitHub のリポジトリ設定 → Pages → Branch を `main` / `(root)` に設定
3. `mockup/` フォルダは公開前に削除してください

# Playwright MCP ブラウザ操作テスト

このプロジェクトは、Playwright を使用したブラウザ自動化テストのサンプルです。

## セットアップ

依存関係は既にインストール済みです。

## テストの実行

### 基本的なテスト実行（ヘッドレスモード）
```bash
npm test
```

### ブラウザを表示しながらテスト実行
```bash
npm run test:headed
```

### UIモードでテスト実行（インタラクティブ）
```bash
npm run test:ui
```

### デバッグモードでテスト実行
```bash
npm run test:debug
```

### テストレポートを表示
```bash
npm run report
```

## テストファイル

- `tests/example.spec.ts` - サンプルのブラウザ操作テスト
  - Google検索のテスト
  - GitHubページへのアクセステスト
  - フォーム操作のテスト
  - ナビゲーションとクリック操作のテスト

## 主な機能

- ✅ ページナビゲーション
- ✅ 要素の検索とクリック
- ✅ フォーム入力
- ✅ アサーション（検証）
- ✅ スクリーンショット取得
- ✅ 複数のブラウザサポート（Chromium設定済み）

## ディレクトリ構造

```
.
├── tests/              # テストファイル
├── screenshots/        # スクリーンショット保存先
├── playwright.config.ts # Playwright設定
├── tsconfig.json       # TypeScript設定
└── package.json        # プロジェクト設定
```

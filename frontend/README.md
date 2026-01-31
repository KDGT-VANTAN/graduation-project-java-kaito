# Weather App Frontend

React.js + Viteで構築されたフロントエンドアプリケーションです。

## セットアップ

### 依存関係のインストール

```bash
cd frontend
npm install
```

### 環境変数の設定（オプション）

バックエンドのURLを変更する必要がある場合、`.env.local`ファイルを作成：

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:8080
```

**注意**: `.env.local`は個人設定用で、Gitにはコミットされません。

## 開発サーバーの起動

```bash
npm run dev
```

開発サーバーは `http://localhost:3000` で起動します。

## ビルド

本番環境用のビルド:

```bash
npm run build
```

ビルドされたファイルは `dist/` ディレクトリに出力されます。

## プレビュー

ビルドされたアプリケーションのプレビュー:

```bash
npm run preview
```

## プロキシ設定

`vite.config.js`で、`/api`へのリクエストは自動的にバックエンド（デフォルト: `http://localhost:8080`）にプロキシされます。

## チーム開発

このプロジェクトはチーム開発です。詳細は以下のドキュメントを参照してください：

- **[TEAM_DEVELOPMENT.md](./TEAM_DEVELOPMENT.md)** - チーム開発ガイド
- **[API_SPEC.md](./API_SPEC.md)** - API仕様書（バックエンドチームと共有）

## プロジェクト構造

```
frontend/
├── src/
│   ├── components/    # 再利用可能なコンポーネント
│   ├── utils/         # ユーティリティ関数（API通信など）
│   ├── App.jsx        # メインアプリコンポーネント
│   └── main.jsx       # エントリーポイント
├── API_SPEC.md        # API仕様書
├── TEAM_DEVELOPMENT.md # チーム開発ガイド
└── package.json
```


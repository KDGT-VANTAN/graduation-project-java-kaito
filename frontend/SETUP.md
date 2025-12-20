# セットアップ完了 ✅

## 現在の状態

✅ React.js + Viteの開発環境がセットアップ済み
✅ バックエンドAPIとの連携設定完了
✅ CORS設定完了
✅ 基本的なコンポーネント構造作成済み

## 動作確認方法

### 1. フロントエンド開発サーバーの起動

```bash
cd frontend
npm run dev
```

開発サーバーは `http://localhost:3000` で起動します。

### 2. バックエンドサーバーの起動

別のターミナルで：

```bash
# プロジェクトルートで
./mvnw spring-boot:run
```

バックエンドサーバーは `http://localhost:8080` で起動します。

### 3. ブラウザで確認

1. `http://localhost:3000` を開く
2. 「ユーザー一覧」が表示される
3. バックエンドにユーザーが登録されていれば、一覧が表示される

## 作成されたファイル構造

```
frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # ヘッダーコンポーネント
│   │   └── Header.css
│   ├── utils/
│   │   └── api.js              # API通信のユーティリティ
│   ├── App.jsx                 # メインアプリコンポーネント
│   ├── App.css
│   ├── main.jsx                # エントリーポイント
│   └── index.css
├── package.json
├── vite.config.js
└── index.html
```

## APIエンドポイント

- `GET /api/users` - 全ユーザー取得
- `POST /api/users` - ユーザー登録

## 次のステップ

1. ユーザー登録フォームの作成
2. 天気情報表示機能の追加
3. ルーティングの設定（複数ページ対応）
4. 認証機能の実装


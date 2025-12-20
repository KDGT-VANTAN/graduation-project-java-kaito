# チーム開発ガイド

このドキュメントは、フロントエンド開発者がチーム開発を行う際のガイドです。

## プロジェクト構成

```
graduation-project-java-kaito/
├── frontend/          # フロントエンド（React.js）
│   ├── src/
│   │   ├── components/    # 再利用可能なコンポーネント
│   │   ├── utils/         # ユーティリティ関数（API通信など）
│   │   └── ...
│   └── ...
└── src/               # バックエンド（Spring Boot）
    └── main/java/...
```

## 開発環境のセットアップ

### 1. 依存関係のインストール

```bash
cd frontend
npm install
```

### 2. 環境変数の設定

`.env.example`をコピーして`.env.local`を作成：

```bash
cp .env.example .env.local
```

`.env.local`でバックエンドのURLを設定（必要に応じて変更）：

```env
VITE_API_BASE_URL=http://localhost:8080
```

**注意**: `.env.local`は`.gitignore`に含まれているため、個人の設定を保存できます。

### 3. 開発サーバーの起動

```bash
npm run dev
```

フロントエンドは `http://localhost:3000` で起動します。

## バックエンドとの連携

### API通信

`src/utils/api.js`にAPI通信の関数を定義しています。

```javascript
import { userAPI } from './utils/api'

// ユーザー一覧取得
const users = await userAPI.getAllUsers()

// ユーザー登録
const newUser = await userAPI.createUser({
  email: 'user@example.com',
  password: 'password123',
  nickname: 'ユーザー名'
})
```

### プロキシ設定

開発環境では、`vite.config.js`のプロキシ設定により、`/api`へのリクエストが自動的にバックエンド（`http://localhost:8080`）に転送されます。

### CORS設定

バックエンドでCORSが設定されているため、フロントエンドから直接APIを呼び出せます。

## バックエンドチームとの連携

### API仕様の確認

`API_SPEC.md`にAPI仕様が記載されています。新しいエンドポイントが追加された場合は、このドキュメントを確認してください。

### エンドポイントの追加

バックエンドに新しいエンドポイントが追加された場合：

1. `API_SPEC.md`を確認
2. `src/utils/api.js`に新しいAPI関数を追加
3. 必要に応じてコンポーネントで使用

例：
```javascript
// src/utils/api.js に追加
export const weatherAPI = {
  getWeather: async (location) => {
    const response = await apiClient.get(`/weather?location=${location}`)
    return response.data
  }
}
```

### バックエンドサーバーの起動確認

フロントエンド開発時は、バックエンドサーバーが起動している必要があります。

バックエンドチームに確認：
- サーバーの起動方法
- デフォルトのポート番号（通常は8080）
- データベースのセットアップが必要か

## コーディング規約

### コンポーネントの命名

- コンポーネントファイルは`PascalCase.jsx`（例: `UserList.jsx`）
- コンポーネント名も`PascalCase`（例: `function UserList()`）

### ファイル構成

```
src/
├── components/        # 再利用可能なコンポーネント
│   ├── Header.jsx
│   └── Header.css
├── pages/            # ページコンポーネント（将来的に追加）
├── utils/            # ユーティリティ関数
│   └── api.js
└── App.jsx           # メインアプリ
```

### API呼び出しのエラーハンドリング

```javascript
try {
  const data = await userAPI.getAllUsers()
  setUsers(data)
} catch (error) {
  console.error('Error:', error)
  setError('データの取得に失敗しました')
}
```

## よくある問題と解決方法

### 1. CORSエラー

**症状**: ブラウザのコンソールにCORSエラーが表示される

**解決方法**:
- バックエンドのCORS設定を確認
- `UserController`に`@CrossOrigin`アノテーションが付いているか確認

### 2. API接続エラー

**症状**: ネットワークエラーが発生する

**解決方法**:
- バックエンドサーバーが起動しているか確認
- `.env.local`の`VITE_API_BASE_URL`が正しいか確認
- プロキシ設定（`vite.config.js`）を確認

### 3. データが表示されない

**症状**: APIは成功しているが、画面にデータが表示されない

**解決方法**:
- ブラウザの開発者ツールでレスポンスを確認
- データの構造が期待通りか確認
- `console.log`でデータを確認

## Git運用

### コミットメッセージ

- `feat: 新機能追加`
- `fix: バグ修正`
- `style: スタイル変更`
- `refactor: リファクタリング`
- `docs: ドキュメント更新`

### ブランチ運用

- `main`: 本番環境用
- `develop`: 開発用
- `feature/機能名`: 機能開発用

## 連絡事項

バックエンドチームと連携が必要な場合：

1. API仕様の変更依頼
2. 新しいエンドポイントの追加依頼
3. エラーレスポンス形式の確認
4. データベーススキーマの変更確認

---

**更新日**: 2024-XX-XX
**メンテナー**: フロントエンドチーム


# API仕様書

このドキュメントは、バックエンドチームとフロントエンドチームの間で共有するAPI仕様書です。

## ベースURL

- 開発環境: `http://localhost:8080`
- 本番環境: （要確認）

## 認証

現在は認証なしでアクセス可能です。将来的に認証が必要になった場合は、このドキュメントを更新してください。

## エンドポイント一覧

### ユーザー関連

#### 1. 全ユーザー取得

**リクエスト**
```
GET /api/users
```

**レスポンス**
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "nickname": "ユーザー名",
    "birthday": "1990-01-01",
    "height": 170,
    "gender": "male",
    "location": "東京",
    "provider": "local",
    "createdAt": "2024-01-01T00:00:00",
    "updatedAt": "2024-01-01T00:00:00"
  }
]
```

**ステータスコード**
- `200 OK`: 成功

---

#### 2. ユーザー登録

**リクエスト**
```
POST /api/users
Content-Type: application/json
```

**リクエストボディ**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "nickname": "新規ユーザー",
  "birthday": "1990-01-01",
  "height": 170,
  "gender": "male",
  "location": "東京"
}
```

**必須フィールド**
- `email`: メールアドレス（ユニーク）
- `password`: パスワード

**オプションフィールド**
- `nickname`: ニックネーム
- `birthday`: 誕生日（YYYY-MM-DD形式）
- `height`: 身長（数値）
- `gender`: 性別（文字列）
- `location`: 現在地（文字列）

**レスポンス**
```json
{
  "id": 1,
  "email": "newuser@example.com",
  "nickname": "新規ユーザー",
  "birthday": "1990-01-01",
  "height": 170,
  "gender": "male",
  "location": "東京",
  "provider": "local",
  "createdAt": "2024-01-01T00:00:00",
  "updatedAt": "2024-01-01T00:00:00"
}
```

**ステータスコード**
- `200 OK`: 登録成功
- `400 Bad Request`: バリデーションエラー
- `500 Internal Server Error`: サーバーエラー（例: メールアドレス重複）

**エラーレスポンス例**
```json
{
  "error": "このメールアドレスは既に登録されています"
}
```

---

## エラーハンドリング

### 共通エラーレスポンス形式

```json
{
  "error": "エラーメッセージ",
  "message": "詳細なエラー説明（オプション）"
}
```

### HTTPステータスコード

- `200 OK`: リクエスト成功
- `400 Bad Request`: リクエストが不正
- `401 Unauthorized`: 認証が必要
- `404 Not Found`: リソースが見つからない
- `500 Internal Server Error`: サーバーエラー

## CORS設定

バックエンドで以下のCORS設定が有効になっています：
- 許可オリジン: `http://localhost:3000`（フロントエンド開発サーバー）

## 注意事項

1. **パスワード**: リクエストボディに含まれますが、レスポンスには含まれません（セキュリティのため）
2. **日付形式**: `birthday`は`YYYY-MM-DD`形式、`createdAt`/`updatedAt`はISO 8601形式
3. **メールアドレス**: ユニーク制約あり。重複登録はエラーになります

## 更新履歴

- 2024-XX-XX: 初版作成

---

**バックエンドチームへの連絡事項**
- 新しいエンドポイントが追加されたら、このドキュメントを更新してください
- エラーレスポンスの形式が変更された場合も、このドキュメントを更新してください


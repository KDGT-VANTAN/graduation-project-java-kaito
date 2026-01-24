# ビルド用のステージ
FROM node:20 AS build
WORKDIR /app

# 依存関係の定義をコピーしてインストール
COPY package*.json ./
RUN npm install

# ソースコードをコピーしてビルド
COPY . .
# APIベースURLを環境変数から埋め込む場合はここで設定
# 本番ビルドを実行
RUN npm run build

# 実行用のステージ（Nginxを使用）
FROM nginx:stable-alpine
# ビルド済みのファイルをNginxの公開ディレクトリにコピー
COPY --from=build /app/dist /usr/share/nginx/html
# Nginxの設定ファイルをコピー（SPAルーティングとプロキシ用）
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

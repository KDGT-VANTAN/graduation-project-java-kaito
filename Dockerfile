# ビルド用のステージ
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

# Mavenラッパーと設定ファイルをコピー
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
# 実行権限を付与
RUN chmod +x mvnw
# 依存関係を先にダウンロード（ビルド時間の短縮）
RUN ./mvnw dependency:go-offline

# ソースコードをコピーしてビルド
COPY src ./src
RUN ./mvnw clean package -DskipTests

# 実行用のステージ
FROM eclipse-temurin:25-jre
WORKDIR /app
# ビルドステージからjarファイルをコピー
COPY --from=build /app/target/*.jar app.jar

# Spring Bootのデフォルトポート
EXPOSE 8080

# アプリケーションの実行
ENTRYPOINT ["java", "-Xmx384m", "-Xms384m", "-Duser.timezone=Asia/Tokyo", "-jar", "app.jar"]

# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /workspace

# Cache Maven dependencies first for faster rebuilds
COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn package -DskipTests -B

FROM eclipse-temurin:25-jre
WORKDIR /app

RUN groupadd --system app && useradd --system --gid app app \
    && mkdir -p /app/uploads \
    && chown -R app:app /app

COPY --from=build --chown=app:app /workspace/target/findit-0.0.1-SNAPSHOT.jar /app/app.jar

ENV PORT=8080 \
    APP_UPLOAD_DIR=/app/uploads

EXPOSE 8080

USER app

ENTRYPOINT ["sh", "-c", "exec java ${JAVA_OPTS:-} -Dserver.port=${PORT:-8080} -Dserver.forward-headers-strategy=${FORWARD_HEADERS_STRATEGY:-framework} -jar /app/app.jar"]

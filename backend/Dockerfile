FROM maven:3.9-eclipse-temurin-17 AS build
COPY . /app
WORKDIR /app
RUN mvn -q package -DskipTests
FROM eclipse-temurin:17-jre
COPY --from=build /app/target/*.jar /app.jar
CMD ["java","-jar","/app.jar"]

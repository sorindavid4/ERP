# syntax=docker/dockerfile:1

# 1) Build the React client
FROM node:24-alpine AS client
WORKDIR /src/ERP.Client
COPY ERP.Client/package.json ERP.Client/package-lock.json ./
RUN npm ci
COPY ERP.Client/ ./
RUN npm run build

# 2) Restore, test and publish the API
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS api
WORKDIR /src
COPY ERP/ERP.sln ./
COPY ERP/ERP.Api/ERP.Api.csproj ERP.Api/
COPY ERP/ERP.Application/ERP.Application.csproj ERP.Application/
COPY ERP/ERP.Domain/ERP.Domain.csproj ERP.Domain/
COPY ERP/ERP.Infrastructure/ERP.Infrastructure.csproj ERP.Infrastructure/
COPY ERP/ERP.Application.Tests/ERP.Application.Tests.csproj ERP.Application.Tests/
RUN dotnet restore ERP.sln
COPY ERP/ ./
RUN dotnet test ERP.Application.Tests --no-restore
RUN dotnet publish ERP.Api -c Release -o /app --no-restore
COPY --from=client /src/ERP.Client/dist /app/wwwroot

# 3) Runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=api /app ./
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
USER app
ENTRYPOINT ["dotnet", "ERP.Api.dll"]

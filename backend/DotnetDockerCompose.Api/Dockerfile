# Runtime base
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 5000

# Build stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["DotnetDockerCompose.Api/DotnetDockerCompose.Api.csproj", "DotnetDockerCompose.Api/"]
RUN dotnet restore "DotnetDockerCompose.Api/DotnetDockerCompose.Api.csproj"
COPY . .
WORKDIR "/src/DotnetDockerCompose.Api"
RUN dotnet build "DotnetDockerCompose.Api.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "DotnetDockerCompose.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Production image
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENV ASPNETCORE_URLS=http://+:5000
ENTRYPOINT ["dotnet", "DotnetDockerCompose.Api.dll"]

# Development image — dotnet watch with bind mount
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS development
WORKDIR /src
ENV ASPNETCORE_URLS=http://+:5000
ENV DOTNET_USE_POLLING_FILE_WATCHER=true
EXPOSE 5000
ENTRYPOINT ["dotnet", "watch", "run", "--project", "DotnetDockerCompose.Api/DotnetDockerCompose.Api.csproj", "--no-launch-profile"]

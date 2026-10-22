# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy project files and restore
COPY ["services/api/Aavora.Api.csproj", "services/api/"]
RUN dotnet restore "services/api/Aavora.Api.csproj"

# Copy source code and build
COPY ["services/api/", "services/api/"]
WORKDIR "/src/services/api"
RUN dotnet build "Aavora.Api.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "Aavora.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 5183
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Aavora.Api.dll"]

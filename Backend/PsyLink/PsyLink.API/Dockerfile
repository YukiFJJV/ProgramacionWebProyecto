FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Directory.Build.props ./
COPY PsyLink.API/PsyLink.API.csproj PsyLink.API/
COPY PsyLink.Application/PsyLink.Application.csproj PsyLink.Application/
COPY PsyLink.Domain/PsyLink.Domain.csproj PsyLink.Domain/
COPY PsyLink.Infrastructure/PsyLink.Infrastructure.csproj PsyLink.Infrastructure/
RUN dotnet restore PsyLink.API/PsyLink.API.csproj

COPY . .
RUN dotnet publish PsyLink.API/PsyLink.API.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgssapi-krb5-2 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/publish .

EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "PsyLink.API.dll"]

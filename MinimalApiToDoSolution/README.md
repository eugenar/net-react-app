# ASP.NET Core 10 Minimal Web app using EF Core and SQLite database

## Migrations (EF Core)

Install tool
```
    dotnet tool install --global dotnet-ef
```

Create the initial SQLite database
```
    dotnet ef migrations add InitialCreate
```

Apply updates
```
    dotnet ef database update
```

## Open API

Install
```
    dotnet add package Microsoft.AspNetCore.OpenApi
```

Install Open API UI support (use Scalar UI instead of Swagger UI)
```
    dotnet add package Scalar.AspNetCore
```

Access Scalar UI at:
https://localhost:5070/scalar/v1
<port> 5070 as specified in the "applicationUrl" property in launchSettings.json

## Tests

```
    dotnet test MinimalApiToDo.Tests.csproj
```



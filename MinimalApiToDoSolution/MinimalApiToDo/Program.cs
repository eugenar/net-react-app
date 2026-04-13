using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors();
builder.Services.AddOpenApi();

// Validation bssed on data annotations
builder.Services.AddValidation();

// Standard API error responses
builder.Services.AddProblemDetails();

// Register SQLite by default; use in-memory database during tests.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? "Data Source=todo.db";
if (builder.Environment.IsEnvironment("Testing"))
{
    builder.Services.AddDbContext<AppDbContext>(opt => opt.UseInMemoryDatabase("TestDb"));
}
else
{
    builder.Services.AddDbContext<AppDbContext>(opt => opt.UseSqlite(connectionString));
}

var app = builder.Build();

app.RegisterEndpoints();

// Global exception handling
app.UseExceptionHandler(exceptionHandlerApp 
    => exceptionHandlerApp.Run(async context 
        => await Results.Problem()
                     .ExecuteAsync(context)));

if (app.Environment.IsDevelopment())
{
    app.UseCors();
    
    // Serve the OpenAPI JSON document at /openapi/v1.json
    app.MapOpenApi();

    // Serve the Scalar UI
    app.MapScalarApiReference();
}

// app.UseHttpsRedirection();

app.Run();

public partial class Program { }



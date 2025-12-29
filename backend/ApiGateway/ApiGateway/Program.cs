using Ocelot.DependencyInjection;
using Ocelot.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Configuration Ocelot
builder.Configuration.AddJsonFile("ocelot.json", optional: false, reloadOnChange: true);

// Configuration de l'authentification JWT
var jwtKey = builder.Configuration["Jwt:Key"];
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer("Bearer", options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey!)),
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// Configuration CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Ajouter Ocelot
builder.Services.AddOcelot();

var app = builder.Build();

// Utiliser CORS
app.UseCors("AllowAll");

// Utiliser l'authentification
app.UseAuthentication();

// Utiliser Ocelot
await app.UseOcelot();

Console.WriteLine("========================================");
Console.WriteLine(" API Gateway démarré sur http://localhost:5000");
Console.WriteLine("========================================");
Console.WriteLine(" Routes disponibles:");
Console.WriteLine("   Auth API:         http://localhost:5000/api/auth/*");
Console.WriteLine("   Client API:       http://localhost:5000/api/clientinfo/*");
Console.WriteLine("                     http://localhost:5000/api/reclamations/*");
Console.WriteLine("   Article API:      http://localhost:5000/api/articles/*");
Console.WriteLine("                     http://localhost:5000/api/clientarticles/*");
Console.WriteLine("   Intervention API: http://localhost:5000/api/interventions/*");
Console.WriteLine("                     http://localhost:5000/api/invoices/*");
Console.WriteLine("========================================");

app.Run();
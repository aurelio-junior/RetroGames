using System.Text.Json;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Filters;
using RetroGames.WebApi.Middlewares;

DotNetEnv.Env.TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "A connection string não foi encontrada. " +
        "Verifique se a variável ConnectionStrings__Default está configurada no arquivo .env.");
}

builder.Services.AddRepositorios(connectionString);
builder.Services.AddServicosDeNegocio();
builder.Services.AddAutorizacao();

builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services
    .AddControllers(options =>
    {
        options.Filters.Add<FluentValidationFilter>();
    })
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var erros = context.ModelState
                .Where(item => item.Value?.Errors.Count > 0)
                .ToDictionary(
                    item => JsonNamingPolicy.CamelCase.ConvertName(item.Key),
                    item => item.Value!.Errors
                        .Select(erro =>
                            string.IsNullOrWhiteSpace(erro.ErrorMessage)
                                ? "Valor inválido."
                                : erro.ErrorMessage)
                        .ToArray());

            var resposta =
                new RetroGamesResponseApiModel<Dictionary<string, string[]>>
                {
                    ResponseCode = ResponseCodes.MODEL_STATE_INVALIDO.Code,
                    Data = erros,
                    ErrorMessage = ResponseCodes.MODEL_STATE_INVALIDO.DefaultMessage
                };

            return new BadRequestObjectResult(resposta);
        };
    });

builder.Services.AddOpenApi();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

using (var escopo = app.Services.CreateScope())
{
    var inicializador = escopo.ServiceProvider
        .GetRequiredService<AdministradorInicializador>();

    await inicializador.InicializarAsync();
}

app.UseExceptionHandler();

app.UseAuthentication();
app.UseAuthorization();if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();

    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint(
            "/openapi/v1.json",
            "RetroGames API v1");
    });
}

app.MapControllers();

app.Run();

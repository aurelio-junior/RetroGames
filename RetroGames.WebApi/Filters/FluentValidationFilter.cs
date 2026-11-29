using System.Reflection;
using System.Text.Json;
using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Filters;

public class FluentValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(
        ActionExecutingContext context,
        ActionExecutionDelegate next)
    {
        var erros = new Dictionary<string, List<string>>();

        foreach (var argumento in context.ActionArguments.Values)
        {
            if (argumento is null)
            {
                continue;
            }

            var tipoValidador = typeof(IValidator<>)
                .MakeGenericType(argumento.GetType());

            var validador = context.HttpContext.RequestServices
                .GetService(tipoValidador);

            if (validador is null)
            {
                continue;
            }

            var metodo = typeof(FluentValidationFilter)
                .GetMethod(
                    nameof(ValidarAsync),
                    BindingFlags.NonPublic | BindingFlags.Static)!
                .MakeGenericMethod(argumento.GetType());

            var tarefa = (Task<ValidationResult>)metodo.Invoke(
                null,
                new object[]
                {
                    validador,
                    argumento,
                    context.HttpContext.RequestAborted
                })!;

            var resultado = await tarefa;

            foreach (var falha in resultado.Errors)
            {
                var propriedade = JsonNamingPolicy.CamelCase
                    .ConvertName(falha.PropertyName);

                if (!erros.ContainsKey(propriedade))
                {
                    erros[propriedade] = new List<string>();
                }

                erros[propriedade].Add(falha.ErrorMessage);
            }
        }

        if (erros.Count > 0)
        {
            var dados = erros.ToDictionary(
                erro => erro.Key,
                erro => erro.Value.ToArray());

            context.Result = new BadRequestObjectResult(
                new RetroGamesResponseApiModel<Dictionary<string, string[]>>
                {
                    ResponseCode = ResponseCodes.MODEL_STATE_INVALIDO.Code,
                    Data = dados,
                    ErrorMessage = ResponseCodes.MODEL_STATE_INVALIDO.DefaultMessage
                });

            return;
        }

        await next();
    }

    private static Task<ValidationResult> ValidarAsync<T>(
        IValidator<T> validador,
        object modelo,
        CancellationToken cancellationToken)
    {
        return validador.ValidateAsync(
            (T)modelo,
            cancellationToken);
    }
}

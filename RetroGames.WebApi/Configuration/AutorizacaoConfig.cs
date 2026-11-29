using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using RetroGames.Model.Constantes;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Configuration;

public static class AutorizacaoConfig
{
    public static IServiceCollection AddAutorizacao(
        this IServiceCollection services)
    {
        services
            .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(options =>
            {
                options.Cookie.Name = "retrogames.sessao";
                options.Cookie.HttpOnly = true;
                options.Cookie.SameSite = SameSiteMode.Strict;
                options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;

                options.ExpireTimeSpan = TimeSpan.FromHours(2);
                options.SlidingExpiration = true;

                options.Events.OnRedirectToLogin = context =>
                {
                    context.Response.StatusCode =
                        StatusCodes.Status401Unauthorized;

                    return context.Response.WriteAsJsonAsync(
                        new RetroGamesResponseApiModel
                        {
                            ResponseCode = ResponseCodes.NAO_AUTENTICADO.Code,
                            ErrorMessage = ResponseCodes.NAO_AUTENTICADO.DefaultMessage
                        });
                };

                options.Events.OnRedirectToAccessDenied = context =>
                {
                    context.Response.StatusCode =
                        StatusCodes.Status403Forbidden;

                    return context.Response.WriteAsJsonAsync(
                        new RetroGamesResponseApiModel
                        {
                            ResponseCode = ResponseCodes.ACESSO_NEGADO.Code,
                            ErrorMessage = ResponseCodes.ACESSO_NEGADO.DefaultMessage
                        });
                };
            });

        services.AddAuthorization(options =>
        {
            options.FallbackPolicy = new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .Build();

            options.AddPolicy(
                Politicas.Administrador,
                policy => policy.RequireClaim(
                    ClaimTypes.Role,
                    PerfilIds.Administrador.ToString()));
        });

        return services;
    }
}

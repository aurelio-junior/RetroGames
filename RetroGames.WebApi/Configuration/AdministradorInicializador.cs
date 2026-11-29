using Microsoft.AspNetCore.Identity;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.WebApi.Configuration;

public class AdministradorInicializador
{
    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IPasswordHasher<Usuario> _passwordHasher;
    private readonly IConfiguration _configuration;

    public AdministradorInicializador(
        IUsuarioRepository usuarioRepository,
        IPasswordHasher<Usuario> passwordHasher,
        IConfiguration configuration)
    {
        _usuarioRepository = usuarioRepository;
        _passwordHasher = passwordHasher;
        _configuration = configuration;
    }

    public async Task InicializarAsync()
    {
        var email = _configuration["AdminInicial:Email"];
        var senha = _configuration["AdminInicial:Senha"];

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(senha))
        {
            throw new InvalidOperationException(
                "Configure AdminInicial__Email e AdminInicial__Senha no arquivo .env.");
        }

        email = email.Trim();

        var administradorExistente =
            await _usuarioRepository.BuscarPorEmailAsync(email);

        if (administradorExistente is not null)
        {
            return;
        }

        var administrador = new Usuario
        {
            Nome = "Administrador",
            Email = email,
            Ativo = true,
            DataCadastro = DateTime.UtcNow,
            IdPerfil = PerfilIds.Administrador
        };

        administrador.SenhaHash = _passwordHasher.HashPassword(
            administrador,
            senha);

        await _usuarioRepository.InserirAsync(administrador);
    }
}

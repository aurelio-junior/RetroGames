using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests.Services;

public class GeneroServiceTests
{
    [Fact]
    public async Task Listar_DevolveGenerosDoRepository()
    {
        var generos = new List<Genero>
        {
            new() { Id = 1, Nome = "Aventura" },
            new() { Id = 2, Nome = "RPG" }
        };

        var repositorioGenero = new Mock<IGeneroRepository>();
        repositorioGenero.Setup(r => r.ListarAsync()).ReturnsAsync(generos);

        var repositorio = new Mock<IRepositorySet>();
        repositorio.SetupGet(r => r.Genero).Returns(repositorioGenero.Object);

        var resultado = await new GeneroService(repositorio.Object).ListarAsync();

        Assert.Equal(generos, resultado);
    }
}

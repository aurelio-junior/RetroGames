using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests.Services;

public class CondicaoJogoServiceTests
{
    [Fact]
    public async Task Listar_DevolveCondicoesDoRepository()
    {
        var condicoes = new List<CondicaoJogo>
        {
            new() { Id = 1, Descricao = "Novo" },
            new() { Id = 2, Descricao = "Seminovo" }
        };

        var repositorioCondicao = new Mock<ICondicaoJogoRepository>();
        repositorioCondicao.Setup(r => r.ListarAsync()).ReturnsAsync(condicoes);

        var repositorio = new Mock<IRepositorySet>();
        repositorio.SetupGet(r => r.CondicaoJogo).Returns(repositorioCondicao.Object);

        var resultado = await new CondicaoJogoService(repositorio.Object).ListarAsync();

        Assert.Equal(condicoes, resultado);
    }
}

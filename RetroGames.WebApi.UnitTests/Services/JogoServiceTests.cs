using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests.Services;

public class JogoServiceTests
{
    private readonly Mock<IRepositorySet> _repositorio = new();
    private readonly Mock<IPlataformaRepository> _plataforma = new();
    private readonly Mock<IJogoRepository> _jogo = new();
    private readonly Mock<IJogoGeneroRepository> _jogoGenero = new();
    private readonly Mock<IGeneroRepository> _genero = new();
    private readonly Mock<ICondicaoJogoRepository> _condicao = new();

    public JogoServiceTests()
    {
        _repositorio.SetupGet(r => r.Plataforma).Returns(_plataforma.Object);
        _repositorio.SetupGet(r => r.Jogo).Returns(_jogo.Object);
        _repositorio.SetupGet(r => r.JogoGenero).Returns(_jogoGenero.Object);
        _repositorio.SetupGet(r => r.Genero).Returns(_genero.Object);
        _repositorio.SetupGet(r => r.CondicaoJogo).Returns(_condicao.Object);
    }

    private JogoService CriarService() => new(_repositorio.Object);

    [Fact]
    public async Task Inserir_PlataformaInexistente_LancaErroENaoGrava()
    {
        _plataforma.Setup(r => r.BuscarPorIdAsync(99))
            .ReturnsAsync((Plataforma?)null);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().InserirAsync(
                new Jogo { IdPlataforma = 99, IdCondicaoJogo = 1 },
                new[] { 1 }));

        Assert.Equal(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA, erro.Erro);
        _jogo.Verify(r => r.InserirAsync(It.IsAny<Jogo>()), Times.Never);
    }

    [Fact]
    public async Task Inserir_CondicaoInexistente_LancaErroENaoGrava()
    {
        _plataforma.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Plataforma { Id = 1 });

        _condicao.Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<CondicaoJogo>());

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().InserirAsync(
                new Jogo { IdPlataforma = 1, IdCondicaoJogo = 99 },
                new[] { 1 }));

        Assert.Equal(BusinessErrors.CONDICAO_NAO_ENCONTRADA, erro.Erro);
        _jogo.Verify(r => r.InserirAsync(It.IsAny<Jogo>()), Times.Never);
    }

    [Fact]
    public async Task Inserir_GeneroInexistente_LancaErroENaoGrava()
    {
        _plataforma.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Plataforma { Id = 1 });

        _condicao.Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<CondicaoJogo>
            {
                new() { Id = 1, Descricao = "Novo" }
            });

        _genero.Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<Genero>());

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().InserirAsync(
                new Jogo { IdPlataforma = 1, IdCondicaoJogo = 1 },
                new[] { 99 }));

        Assert.Equal(BusinessErrors.GENERO_NAO_ENCONTRADO, erro.Erro);
        _jogo.Verify(r => r.InserirAsync(It.IsAny<Jogo>()), Times.Never);
    }

    [Fact]
    public async Task Listar_ComFiltroDeGenero_EnviaSomenteIdsDosJogosDoGenero()
    {
        _jogoGenero.Setup(r => r.ListarTodosAsync())
            .ReturnsAsync(new List<JogoGenero>
            {
                new() { IdJogo = 10, IdGenero = 2 },
                new() { IdJogo = 11, IdGenero = 3 },
                new() { IdJogo = 12, IdGenero = 2 },
                new() { IdJogo = 10, IdGenero = 2 }
            });

        _jogo.Setup(r => r.ListarAsync(
                null, null, It.IsAny<IReadOnlyCollection<int>?>(),
                false, 1, 10))
            .ReturnsAsync((new List<Jogo>(), 0));

        await CriarService().ListarAsync(null, null, 2, 1, 10, false);

        _jogo.Verify(r => r.ListarAsync(
            null,
            null,
            It.Is<IReadOnlyCollection<int>?>(ids =>
                ids != null && ids.OrderBy(x => x).SequenceEqual(new[] { 10, 12 })),
            false,
            1,
            10), Times.Once);
    }

    [Fact]
    public async Task Listar_SemFiltroDeGenero_NaoConsultaVinculosENaoRestringeIds()
    {
        _jogo.Setup(r => r.ListarAsync(
                null, null, null, false, 1, 10))
            .ReturnsAsync((new List<Jogo>(), 0));

        await CriarService().ListarAsync(null, null, null, 1, 10, false);

        _jogoGenero.Verify(r => r.ListarTodosAsync(), Times.Never);
        _jogo.Verify(r => r.ListarAsync(
            null, null, null, false, 1, 10), Times.Once);
    }

    [Fact]
    public async Task Listar_ComJogos_MontaNomeDaPlataformaEDescricaoDaCondicao()
    {
        var jogo = new Jogo
        {
            Id = 5,
            Nome = "Jogo teste",
            IdPlataforma = 1,
            IdCondicaoJogo = 2
        };

        _jogo.Setup(r => r.ListarAsync(
                null, null, null, false, 1, 10))
            .ReturnsAsync((new List<Jogo> { jogo }, 1));

        _jogoGenero.Setup(r => r.ListarPorJogosAsync(
                It.IsAny<IReadOnlyCollection<int>>()))
            .ReturnsAsync(new List<JogoGenero>
            {
                new() { IdJogo = 5, IdGenero = 3 }
            });

        _plataforma.Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<Plataforma>
            {
                new() { Id = 1, Nome = "Nintendo" }
            });

        _condicao.Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<CondicaoJogo>
            {
                new() { Id = 2, Descricao = "Seminovo" }
            });

        _genero.Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<Genero>
            {
                new() { Id = 3, Nome = "Aventura" }
            });

        var resultado = await CriarService().ListarAsync(
            null, null, null, 1, 10, false);

        Assert.Equal(1, resultado.Total);
        var detalhe = Assert.Single(resultado.Jogos);
        Assert.Equal("Nintendo", detalhe.NomePlataforma);
        Assert.Equal("Seminovo", detalhe.DescricaoCondicao);
        Assert.Equal("Aventura", Assert.Single(detalhe.Generos).Nome);
    }

    [Fact]
    public async Task BuscarPorId_Inexistente_LancaJogoNaoEncontrado()
    {
        _jogo.Setup(r => r.BuscarPorIdAsync(99))
            .ReturnsAsync((Jogo?)null);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().BuscarPorIdAsync(99, false));

        Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO, erro.Erro);
    }

    [Fact]
    public async Task Desativar_IdInexistente_LancaErroENaoDesativa()
    {
        _jogo.Setup(r => r.BuscarPorIdAsync(99))
            .ReturnsAsync((Jogo?)null);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().DesativarAsync(99));

        Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO, erro.Erro);
        _jogo.Verify(r => r.DesativarAsync(It.IsAny<int>()), Times.Never);
    }
}

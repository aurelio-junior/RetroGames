using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests.Services;

public class PlataformaServiceTests
{
    private readonly Mock<IPlataformaRepository> _plataforma = new();
    private readonly Mock<IRepositorySet> _repositorio = new();

    public PlataformaServiceTests()
    {
        _repositorio.SetupGet(r => r.Plataforma).Returns(_plataforma.Object);
    }

    private PlataformaService CriarService() => new(_repositorio.Object);

    [Fact]
    public async Task BuscarPorId_IdInexistente_LancaNaoEncontrada()
    {
        _plataforma.Setup(r => r.BuscarPorIdAsync(99))
            .ReturnsAsync((Plataforma?)null);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().BuscarPorIdAsync(99));

        Assert.Equal(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA, erro.Erro);
    }

    [Fact]
    public async Task Inserir_NomeJaCadastrado_LancaNomeDuplicadoENaoInsere()
    {
        _plataforma.Setup(r => r.ExisteComNomeAsync("PlayStation", null))
            .ReturnsAsync(true);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().InserirAsync(new Plataforma { Nome = "PlayStation" }));

        Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO, erro.Erro);
        _plataforma.Verify(r => r.InserirAsync(It.IsAny<Plataforma>()), Times.Never);
    }

    [Fact]
    public async Task Inserir_RepositoryLancaDuplicidade_TraduzParaErroDeNegocio()
    {
        _plataforma.Setup(r => r.ExisteComNomeAsync("Xbox", null))
            .ReturnsAsync(false);

        _plataforma.Setup(r => r.InserirAsync(It.IsAny<Plataforma>()))
            .ThrowsAsync(new RegistroDuplicadoException("Duplicado", new Exception()));

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().InserirAsync(new Plataforma { Nome = "Xbox" }));

        Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO, erro.Erro);
    }

    [Fact]
    public async Task Inserir_NomeLivre_DevolvePlataformaComIdGerado()
    {
        _plataforma.Setup(r => r.ExisteComNomeAsync("Nintendo", null))
            .ReturnsAsync(false);

        _plataforma.Setup(r => r.InserirAsync(It.IsAny<Plataforma>()))
            .ReturnsAsync(42);

        var resultado = await CriarService().InserirAsync(
            new Plataforma { Nome = " Nintendo " });

        Assert.Equal(42, resultado.Id);
        Assert.Equal("Nintendo", resultado.Nome);
    }

    [Fact]
    public async Task Alterar_MantemProprioNome_RealizaAlteracao()
    {
        _plataforma.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Plataforma { Id = 1, Nome = "PlayStation" });

        _plataforma.Setup(r => r.ExisteComNomeAsync("PlayStation", 1))
            .ReturnsAsync(false);

        var plataforma = new Plataforma { Id = 1, Nome = "PlayStation" };

        await CriarService().AlterarAsync(plataforma);

        _plataforma.Verify(r => r.AlterarAsync(plataforma), Times.Once);
    }

    [Fact]
    public async Task Excluir_PlataformaComJogos_LancaErroENaoExclui()
    {
        _plataforma.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Plataforma { Id = 1, Nome = "PlayStation" });

        _plataforma.Setup(r => r.PossuiJogosAsync(1))
            .ReturnsAsync(true);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => CriarService().ExcluirAsync(1));

        Assert.Equal(BusinessErrors.PLATAFORMA_POSSUI_JOGOS, erro.Erro);
        _plataforma.Verify(r => r.ExcluirAsync(It.IsAny<int>()), Times.Never);
    }
}

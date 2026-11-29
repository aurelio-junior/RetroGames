using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RetroGames.Model.Constantes;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Mappers;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JogoController : ControllerBase
{
    private readonly IJogoService _jogoService;

    public JogoController(IJogoService jogoService)
    {
        _jogoService = jogoService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar(
        [FromQuery] ListarJogoRequestApiModel request)
    {
        var filtro = request.ParaFiltro();

        var incluirInativos = User.IsInRole(
            PerfilIds.Administrador.ToString());

        var (jogos, total) = await _jogoService.ListarAsync(
            filtro.Busca,
            filtro.IdPlataforma,
            filtro.IdGenero,
            filtro.Pagina,
            filtro.TamanhoPagina,
            incluirInativos);

        var itens = jogos
            .Select(jogo => jogo.ParaListarResponse())
            .ToList();

        var totalPaginas = filtro.TamanhoPagina > 0
            ? (int)Math.Ceiling((double)total / filtro.TamanhoPagina)
            : 0;

        var pagina = new PaginaResponseApiModel<ListarJogoResponseApiModel>
        {
            Itens = itens,
            Pagina = filtro.Pagina,
            TamanhoPagina = filtro.TamanhoPagina,
            TotalItens = total,
            TotalPaginas = totalPaginas
        };

        return Ok(new RetroGamesResponseApiModel<PaginaResponseApiModel<ListarJogoResponseApiModel>>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = pagina,
            ErrorMessage = null
        });
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> ListarPorId(int id)
    {
        var incluirInativos = User.IsInRole(
            PerfilIds.Administrador.ToString());

        var jogo = await _jogoService.BuscarPorIdAsync(
            id,
            incluirInativos);

        var data = jogo.ParaDetalheResponse();

        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = data,
            ErrorMessage = null
        });
    }

    [HttpPost]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<IActionResult> Inserir(
        [FromBody] InserirJogoRequestApiModel request)
    {
        var jogo = request.ParaModelo();

        var criado = await _jogoService.InserirAsync(
            jogo,
            request.IdsGeneros);

        var data = criado.ParaDetalheResponse();

        var resposta =
            new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
            {
                ResponseCode = ResponseCodes.SUCESSO,
                Data = data,
                ErrorMessage = null
            };

        return CreatedAtAction(
            nameof(ListarPorId),
            new { id = criado.Jogo.Id },
            resposta);
    }

    [HttpPut("{id:int}")]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<IActionResult> Alterar(
        int id,
        [FromBody] AlterarJogoRequestApiModel request)
    {
        var jogo = request.ParaModelo();
        jogo.Id = id;

        var atualizado = await _jogoService.AlterarAsync(
            jogo,
            request.IdsGeneros);

        var data = atualizado.ParaDetalheResponse();

        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = data,
            ErrorMessage = null
        });
    }

    [HttpDelete("{id:int}")]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<IActionResult> Desativar(int id)
    {
        await _jogoService.DesativarAsync(id);

        return Ok(new RetroGamesResponseApiModel
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null
        });
    }
}

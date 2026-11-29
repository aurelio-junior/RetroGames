using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators;

public class AlterarJogoRequestValidator
    : AbstractValidator<AlterarJogoRequestApiModel>
{
    public AlterarJogoRequestValidator()
    {
        RuleFor(x => x.Nome)
            .NotEmpty().WithMessage("Informe o nome.");

        RuleFor(x => x.AnoLancamento)
            .InclusiveBetween(1970, 2100)
            .WithMessage("Ano de lançamento inválido.");

        RuleFor(x => x.Preco)
            .GreaterThan(0)
            .WithMessage("O preço deve ser maior que zero.");

        RuleFor(x => x.Estoque)
            .GreaterThanOrEqualTo(0)
            .WithMessage("O estoque não pode ser negativo.");

        RuleFor(x => x.IdPlataforma)
            .GreaterThan(0)
            .WithMessage("Selecione uma plataforma.");

        RuleFor(x => x.IdCondicaoJogo)
            .GreaterThan(0)
            .WithMessage("Selecione uma condição.");

        RuleFor(x => x.IdsGeneros)
            .NotEmpty()
            .WithMessage("Selecione ao menos um gênero.");

        RuleForEach(x => x.IdsGeneros)
            .GreaterThan(0)
            .WithMessage("Selecione gêneros válidos.");
    }
}

namespace K4PetCare.Application.Abstractions.Email;

public sealed class EmailNotConfiguredException : Exception
{
    public EmailNotConfiguredException(string message)
        : base(message)
    {
    }
}

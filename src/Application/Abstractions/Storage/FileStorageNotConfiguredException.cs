namespace K4PetCare.Application.Abstractions.Storage;

public sealed class FileStorageNotConfiguredException : Exception
{
    public FileStorageNotConfiguredException(string message)
        : base(message)
    {
    }
}

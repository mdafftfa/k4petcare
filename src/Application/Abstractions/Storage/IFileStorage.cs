namespace K4PetCare.Application.Abstractions.Storage;

public sealed record FileUploadRequest(string Folder, string FileName, string ContentType);

public sealed record PresignedFileUpload(string UploadUrl, string PublicUrl);

public sealed record StoredFile(string PublicUrl);

public interface IFileStorage
{
    Task<PresignedFileUpload> CreatePresignedUploadAsync(
        FileUploadRequest request,
        CancellationToken cancellationToken = default);

    Task<StoredFile> UploadAsync(
        FileUploadRequest request,
        Stream content,
        CancellationToken cancellationToken = default);
}

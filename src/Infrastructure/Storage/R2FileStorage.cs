using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using K4PetCare.Application.Abstractions.Storage;

namespace K4PetCare.Infrastructure.Storage;

public sealed class R2FileStorage : IFileStorage, IDisposable
{
    private readonly R2StorageOptions _options;
    private readonly object _clientLock = new();
    private AmazonS3Client? _client;

    public R2FileStorage(R2StorageOptions options)
    {
        _options = options;
    }

    public async Task<PresignedFileUpload> CreatePresignedUploadAsync(
        FileUploadRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();

        EnsureConfigured();

        var folder = UploadPolicy.NormalizeFolder(request.Folder)
            ?? throw new ArgumentException("Folder unggahan tidak diizinkan.", nameof(request));

        if (!UploadPolicy.TryGetImageExtension(request.ContentType, out var extension))
        {
            throw new ArgumentException("Tipe konten unggahan tidak diizinkan.", nameof(request));
        }

        var normalizedContentType = request.ContentType.Trim().ToLowerInvariant();
        var objectKey = $"{folder}/{DateTime.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{extension}";

        var presignedRequest = new GetPreSignedUrlRequest
        {
            BucketName = _options.BucketName,
            Key = objectKey,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.AddMinutes(_options.PresignedUrlExpiryMinutes),
            ContentType = normalizedContentType,
        };

        var uploadUrl = await GetClient()
            .GetPreSignedURLAsync(presignedRequest)
            .ConfigureAwait(false);
        var publicUrl = $"{_options.PublicUrl}/{objectKey}";

        return new PresignedFileUpload(uploadUrl, publicUrl);
    }

    public async Task<StoredFile> UploadAsync(
        FileUploadRequest request,
        Stream content,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(content);
        cancellationToken.ThrowIfCancellationRequested();

        EnsureConfigured();

        var folder = UploadPolicy.NormalizeFolder(request.Folder)
            ?? throw new ArgumentException("Folder unggahan tidak diizinkan.", nameof(request));

        if (!UploadPolicy.TryGetImageExtension(request.ContentType, out var extension))
        {
            throw new ArgumentException("Tipe konten unggahan tidak diizinkan.", nameof(request));
        }

        var normalizedContentType = request.ContentType.Trim().ToLowerInvariant();
        var objectKey = $"{folder}/{DateTime.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{extension}";

        var putRequest = new PutObjectRequest
        {
            BucketName = _options.BucketName,
            Key = objectKey,
            InputStream = content,
            ContentType = normalizedContentType,
            AutoCloseStream = false,
            UseChunkEncoding = false,
            DisablePayloadSigning = true,
        };

        await GetClient()
            .PutObjectAsync(putRequest, cancellationToken)
            .ConfigureAwait(false);

        return new StoredFile($"{_options.PublicUrl}/{objectKey}");
    }

    public void Dispose()
    {
        _client?.Dispose();
    }

    private void EnsureConfigured()
    {
        var missingKeys = _options.GetMissingConfigurationKeys();
        if (missingKeys.Count > 0)
        {
            throw new FileStorageNotConfiguredException(
                $"Cloudflare R2 belum dikonfigurasi. Lengkapi {string.Join(", ", missingKeys)} " +
                "di .env root project atau environment variable.");
        }

        if (!Uri.TryCreate(_options.PublicUrl, UriKind.Absolute, out var publicUri) ||
            (publicUri.Scheme != Uri.UriSchemeHttps && publicUri.Scheme != Uri.UriSchemeHttp))
        {
            throw new FileStorageNotConfiguredException(
                "R2_PUBLIC_URL harus berupa URL absolut http/https yang valid.");
        }

        if (!Uri.TryCreate(_options.Endpoint, UriKind.Absolute, out var endpointUri) ||
            endpointUri.Scheme != Uri.UriSchemeHttps)
        {
            throw new FileStorageNotConfiguredException(
                "Endpoint Cloudflare R2 harus berupa URL HTTPS yang valid.");
        }
    }

    private AmazonS3Client GetClient()
    {
        if (_client is not null)
        {
            return _client;
        }

        lock (_clientLock)
        {
            _client ??= new AmazonS3Client(
                new BasicAWSCredentials(_options.AccessKeyId, _options.SecretAccessKey),
                new AmazonS3Config
                {
                    ServiceURL = _options.Endpoint,
                    ForcePathStyle = true,
                    AuthenticationRegion = "auto",
                    UseHttp = false,
                });

            return _client;
        }
    }
}

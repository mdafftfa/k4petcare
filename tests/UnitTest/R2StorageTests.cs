using K4PetCare.Application.Abstractions.Storage;
using K4PetCare.Infrastructure.Storage;
using Microsoft.Extensions.Configuration;

namespace UnitTest;

public class R2StorageTests
{
    [Fact]
    public void FromConfiguration_ComputesDefaultEndpointAndTrimsPublicUrl()
    {
        var configuration = BuildConfiguration(new Dictionary<string, string?>
        {
            ["R2_ACCOUNT_ID"] = "account-123",
            ["R2_ACCESS_KEY_ID"] = "access-key",
            ["R2_SECRET_ACCESS_KEY"] = "secret-key",
            ["R2_BUCKET_NAME"] = "k4petcare-media",
            ["R2_PUBLIC_URL"] = "https://media.example.com/",
        });

        var options = R2StorageOptions.FromConfiguration(configuration);

        Assert.Equal(
            "https://account-123.r2.cloudflarestorage.com",
            options.Endpoint);
        Assert.Equal("https://media.example.com", options.PublicUrl);
        Assert.Equal(10, options.PresignedUrlExpiryMinutes);
        Assert.Empty(options.GetMissingConfigurationKeys());
    }

    [Fact]
    public async Task CreatePresignedUploadAsync_ReturnsSignedPutUrlAndPublicUrl()
    {
        var options = BuildOptions();
        using var storage = new R2FileStorage(options);

        var ticket = await storage.CreatePresignedUploadAsync(
            new FileUploadRequest("grooming", "before.jpg", "image/jpeg"));

        Assert.StartsWith("https://account-123.r2.cloudflarestorage.com/", ticket.UploadUrl);
        Assert.Contains("/k4petcare-media/grooming/", ticket.UploadUrl);
        Assert.Contains("X-Amz-Algorithm=AWS4-HMAC-SHA256", ticket.UploadUrl);
        Assert.Contains("X-Amz-Signature=", ticket.UploadUrl);
        Assert.StartsWith("https://media.example.com/grooming/", ticket.PublicUrl);
        Assert.EndsWith(".jpg", ticket.PublicUrl);
        Assert.DoesNotContain("before.jpg", ticket.PublicUrl);
    }

    [Fact]
    public async Task CreatePresignedUploadAsync_ThrowsWhenConfigurationMissing()
    {
        var options = R2StorageOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>()));
        using var storage = new R2FileStorage(options);

        var exception = await Assert.ThrowsAsync<FileStorageNotConfiguredException>(
            () => storage.CreatePresignedUploadAsync(
                new FileUploadRequest("grooming", "before.jpg", "image/jpeg")));

        Assert.Contains("R2_ACCOUNT_ID", exception.Message);
        Assert.Contains("R2_ACCESS_KEY_ID", exception.Message);
        Assert.Contains("R2_SECRET_ACCESS_KEY", exception.Message);
        Assert.Contains("R2_BUCKET_NAME", exception.Message);
        Assert.Contains("R2_PUBLIC_URL", exception.Message);
    }

    [Theory]
    [InlineData("image/gif")]
    [InlineData("application/pdf")]
    [InlineData("text/plain")]
    public async Task CreatePresignedUploadAsync_RejectsUnsupportedContentType(string contentType)
    {
        using var storage = new R2FileStorage(BuildOptions());

        await Assert.ThrowsAsync<ArgumentException>(
            () => storage.CreatePresignedUploadAsync(
                new FileUploadRequest("grooming", "file.bin", contentType)));
    }

    [Fact]
    public async Task UploadAsync_ThrowsWhenConfigurationMissing()
    {
        var options = R2StorageOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>()));
        using var storage = new R2FileStorage(options);
        using var content = new MemoryStream([1, 2, 3]);

        var exception = await Assert.ThrowsAsync<FileStorageNotConfiguredException>(
            () => storage.UploadAsync(
                new FileUploadRequest("grooming", "before.jpg", "image/jpeg"),
                content));

        Assert.Contains("R2_ACCESS_KEY_ID", exception.Message);
    }

    [Fact]
    public async Task UploadAsync_RejectsDisallowedFolderBeforeUploading()
    {
        using var storage = new R2FileStorage(BuildOptions());
        using var content = new MemoryStream([1, 2, 3]);

        await Assert.ThrowsAsync<ArgumentException>(
            () => storage.UploadAsync(
                new FileUploadRequest("private-documents", "secret.jpg", "image/jpeg"),
                content));
    }

    [Theory]
    [InlineData("image/gif")]
    [InlineData("application/pdf")]
    public async Task UploadAsync_RejectsUnsupportedContentTypeBeforeUploading(
        string contentType)
    {
        using var storage = new R2FileStorage(BuildOptions());
        using var content = new MemoryStream([1, 2, 3]);

        await Assert.ThrowsAsync<ArgumentException>(
            () => storage.UploadAsync(
                new FileUploadRequest("grooming", "file.bin", contentType),
                content));
    }

    private static R2StorageOptions BuildOptions()
    {
        return R2StorageOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>
            {
                ["R2_ACCOUNT_ID"] = "account-123",
                ["R2_ACCESS_KEY_ID"] = "test-access-key",
                ["R2_SECRET_ACCESS_KEY"] = "test-secret-key",
                ["R2_BUCKET_NAME"] = "k4petcare-media",
                ["R2_PUBLIC_URL"] = "https://media.example.com",
            }));
    }

    private static IConfiguration BuildConfiguration(
        Dictionary<string, string?> values)
    {
        return new ConfigurationBuilder()
            .AddInMemoryCollection(values)
            .Build();
    }
}

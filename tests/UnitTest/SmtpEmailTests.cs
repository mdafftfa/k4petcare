using K4PetCare.Application.Abstractions.Email;
using K4PetCare.Infrastructure.Email;
using Microsoft.Extensions.Configuration;

namespace UnitTest;

public class SmtpEmailTests
{
    [Fact]
    public void FromConfiguration_TrimsValuesAndUsesDefaultPortAndName()
    {
        var options = SmtpOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>
            {
                ["SMTP_HOST"] = " smtp-relay.brevo.com ",
                ["SMTP_USERNAME"] = " user@example.com ",
                ["SMTP_PASSWORD"] = " secret ",
                ["SMTP_FROM_EMAIL"] = " no-reply@k4petcare.id ",
            }));

        Assert.Equal("smtp-relay.brevo.com", options.Host);
        Assert.Equal(SmtpOptions.DefaultPort, options.Port);
        Assert.Equal("user@example.com", options.Username);
        Assert.Equal("secret", options.Password);
        Assert.Equal("no-reply@k4petcare.id", options.FromEmail);
        Assert.Equal("K4PetCare", options.FromName);
        Assert.Empty(options.GetMissingConfigurationKeys());
    }

    [Fact]
    public void FromConfiguration_ClampsInvalidPortToDefault()
    {
        var options = SmtpOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>
            {
                ["SMTP_PORT"] = "99999",
            }));

        Assert.Equal(SmtpOptions.DefaultPort, options.Port);
    }

    [Fact]
    public void GetMissingConfigurationKeys_ListsEveryRequiredKey()
    {
        var options = SmtpOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>()));

        var missing = options.GetMissingConfigurationKeys();

        Assert.Contains("SMTP_HOST", missing);
        Assert.Contains("SMTP_USERNAME", missing);
        Assert.Contains("SMTP_PASSWORD", missing);
        Assert.Contains("SMTP_FROM_EMAIL", missing);
    }

    [Fact]
    public async Task SendAsync_ThrowsEmailNotConfiguredBeforeConnecting()
    {
        var sender = new SmtpEmailSender(
            SmtpOptions.FromConfiguration(
                BuildConfiguration(new Dictionary<string, string?>())));

        var exception = await Assert.ThrowsAsync<EmailNotConfiguredException>(
            () => sender.SendAsync(BuildMessage()));

        Assert.Contains("SMTP_HOST", exception.Message);
        Assert.Contains("SMTP_PASSWORD", exception.Message);
    }

    [Fact]
    public async Task SendAsync_RejectsInvalidFromEmail()
    {
        var sender = new SmtpEmailSender(BuildConfiguredOptions("bukan-email"));

        var exception = await Assert.ThrowsAsync<EmailNotConfiguredException>(
            () => sender.SendAsync(BuildMessage()));

        Assert.Contains("SMTP_FROM_EMAIL", exception.Message);
    }

    [Theory]
    [InlineData("bukan-email", "Subjek", "<p>Isi</p>", "Isi")]
    [InlineData("tujuan@example.com", " ", "<p>Isi</p>", "Isi")]
    [InlineData("tujuan@example.com", "Subjek", " ", " ")]
    public async Task SendAsync_ValidatesMessageBeforeConnecting(
        string toEmail,
        string subject,
        string htmlBody,
        string textBody)
    {
        var sender = new SmtpEmailSender(BuildConfiguredOptions());

        await Assert.ThrowsAsync<ArgumentException>(
            () => sender.SendAsync(
                new EmailMessage(
                    toEmail,
                    "Penerima",
                    subject,
                    htmlBody,
                    textBody)));
    }

    private static SmtpOptions BuildConfiguredOptions(
        string fromEmail = "no-reply@k4petcare.id")
    {
        return SmtpOptions.FromConfiguration(
            BuildConfiguration(new Dictionary<string, string?>
            {
                ["SMTP_HOST"] = "smtp-relay.brevo.com",
                ["SMTP_PORT"] = "587",
                ["SMTP_USERNAME"] = "user@example.com",
                ["SMTP_PASSWORD"] = "secret",
                ["SMTP_FROM_EMAIL"] = fromEmail,
            }));
    }

    private static EmailMessage BuildMessage()
    {
        return new EmailMessage(
            "penerima@example.com",
            "Penerima",
            "Subjek tes",
            "<p>Isi tes</p>",
            "Isi tes");
    }

    private static IConfiguration BuildConfiguration(
        Dictionary<string, string?> values)
    {
        return new ConfigurationBuilder()
            .AddInMemoryCollection(values)
            .Build();
    }
}

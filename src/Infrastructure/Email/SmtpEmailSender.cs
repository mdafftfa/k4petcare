using K4PetCare.Application.Abstractions.Email;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace K4PetCare.Infrastructure.Email;

public sealed class SmtpEmailSender : IEmailSender
{
    private readonly SmtpOptions _options;

    public SmtpEmailSender(SmtpOptions options)
    {
        _options = options;
    }

    public async Task SendAsync(
        EmailMessage message,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(message);
        cancellationToken.ThrowIfCancellationRequested();

        EnsureConfigured();
        ValidateMessage(message);

        var mimeMessage = new MimeMessage();
        mimeMessage.From.Add(new MailboxAddress(_options.FromName, _options.FromEmail));
        mimeMessage.To.Add(new MailboxAddress(
            string.IsNullOrWhiteSpace(message.ToName) ? message.ToEmail : message.ToName,
            message.ToEmail));
        mimeMessage.Subject = message.Subject;

        var body = new BodyBuilder
        {
            TextBody = message.TextBody,
            HtmlBody = message.HtmlBody,
        };
        mimeMessage.Body = body.ToMessageBody();

        using var client = new SmtpClient();
        var secureSocketOptions = _options.Port == 465
            ? SecureSocketOptions.SslOnConnect
            : SecureSocketOptions.StartTls;

        await client.ConnectAsync(
            _options.Host,
            _options.Port,
            secureSocketOptions,
            cancellationToken).ConfigureAwait(false);
        await client.AuthenticateAsync(
            _options.Username,
            _options.Password,
            cancellationToken).ConfigureAwait(false);
        var request = new SmtpSendRequest(mimeMessage);
        await client.SendAsync(
            FormatOptions.Default,
            request,
            cancellationToken).ConfigureAwait(false);
        await client.DisconnectAsync(quit: true, cancellationToken).ConfigureAwait(false);
    }

    private void EnsureConfigured()
    {
        var missingKeys = _options.GetMissingConfigurationKeys();
        if (missingKeys.Count > 0)
        {
            throw new EmailNotConfiguredException(
                $"SMTP belum dikonfigurasi. Lengkapi {string.Join(", ", missingKeys)} " +
                "di .env root project atau environment variable.");
        }

        if (!MailboxAddress.TryParse(_options.FromEmail, out _))
        {
            throw new EmailNotConfiguredException(
                "SMTP_FROM_EMAIL harus berupa alamat email yang valid.");
        }
    }

    private static void ValidateMessage(EmailMessage message)
    {
        if (!MailboxAddress.TryParse(message.ToEmail, out _))
        {
            throw new ArgumentException(
                "Alamat email tujuan tidak valid.",
                nameof(message));
        }

        if (string.IsNullOrWhiteSpace(message.Subject))
        {
            throw new ArgumentException(
                "Subjek email wajib diisi.",
                nameof(message));
        }

        if (string.IsNullOrWhiteSpace(message.HtmlBody) &&
            string.IsNullOrWhiteSpace(message.TextBody))
        {
            throw new ArgumentException(
                "Isi email wajib diisi.",
                nameof(message));
        }
    }
}

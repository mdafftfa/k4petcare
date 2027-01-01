using System.Globalization;
using System.IO.Ports;
using ESCPOS_NET;
using ESCPOS_NET.Emitters;
using ESCPOS_NET.Utilities;
using PrintAgent.Models;
using DrawingPrinterSettings = System.Drawing.Printing.PrinterSettings;

namespace PrintAgent.Printing;

public sealed class PrinterService(ILogger<EscPosPrinterService> logger)
{
    public ConnectedPrintersResponse GetConnectedPrinters()
    {
        var serialPorts = SerialPort.GetPortNames()
            .OrderBy(p => p, StringComparer.OrdinalIgnoreCase)
            .ToArray();

        if (!OperatingSystem.IsWindows())
        {
            return new ConnectedPrintersResponse([], serialPorts, null);
        }

        var installed = DrawingPrinterSettings.InstalledPrinters
            .Cast<string>()
            .OrderBy(name => name, StringComparer.OrdinalIgnoreCase)
            .ToArray();

        var defaultDoc = new DrawingPrinterSettings();
        string? defaultPrinter = defaultDoc.IsDefaultPrinter ? defaultDoc.PrinterName : null;

        return new ConnectedPrintersResponse(installed, serialPorts, defaultPrinter);
    }

    public async Task PrintReceiptAsync(PrintReceiptRequest req, PrinterSettings settings, CancellationToken ct)
    {
        byte[] payload = BuildReceiptBytes(req, settings.LineWidth);

        if (string.Equals(settings.Mode, "network", StringComparison.OrdinalIgnoreCase))
        {
            var printer = new ImmediateNetworkPrinter(new ImmediateNetworkPrinterSettings
            {
                ConnectionString = $"{settings.NetworkHost}:{settings.NetworkPort}",
                PrinterName = "K4Petcare-Thermal"
            });

            await printer.WriteAsync(payload);
            logger.LogInformation("Terkirim {bytes} byte via ImmediateNetworkPrinter ke {host}:{port}",
                payload.Length, settings.NetworkHost, settings.NetworkPort);
            return;
        }

        if (string.Equals(settings.Mode, "serial", StringComparison.OrdinalIgnoreCase))
        {
            var printer = new SerialPrinter(portName: settings.SerialPortName, baudRate: settings.SerialBaudRate);
            await printer.WriteAsync(payload);
            logger.LogInformation("Terkirim {bytes} byte via SerialPrinter ke {port} ({baud} baud)",
                payload.Length, settings.SerialPortName, settings.SerialBaudRate);
            return;
        }

        throw new InvalidOperationException($"Mode printer tidak didukung: {settings.Mode}");
    }

    private static byte[] BuildReceiptBytes(PrintReceiptRequest req, int width)
    {
        var idCulture = CultureInfo.GetCultureInfo("id-ID");
        string sep = new('-', Math.Max(16, width));
        var e = new EPSON();
        var chunks = new List<byte[]>
        {
            e.Initialize(),
            e.CenterAlign(),
            e.SetStyles(PrintStyle.Bold),
            e.PrintLine(req.ClinicName)
        };

        if (!string.IsNullOrWhiteSpace(req.Address))
        {
            chunks.Add(e.SetStyles(PrintStyle.None));
            chunks.Add(e.PrintLine(req.Address));
        }

        chunks.Add(e.SetStyles(PrintStyle.None));
        chunks.Add(e.LeftAlign());
        chunks.Add(e.PrintLine(sep));

        if (!string.IsNullOrWhiteSpace(req.ReceiptNumber))
        {
            chunks.Add(e.PrintLine($"No     : {req.ReceiptNumber}"));
        }
        chunks.Add(e.PrintLine($"Tanggal: {req.PrintedAt:dd/MM/yyyy HH:mm}"));
        chunks.Add(e.PrintLine(sep));

        foreach (var item in req.Items)
        {
            long lineTotal = (long)Math.Round(item.Qty * item.Price);
            long unitPrice = (long)Math.Round(item.Price);
            chunks.Add(e.PrintLine(item.Name));
            string left = $"{item.Qty} x {unitPrice.ToString("N0", idCulture)}";
            string right = lineTotal.ToString("N0", idCulture);
            chunks.Add(e.PrintLine(PadLeftRight(left, right, width)));
        }

        chunks.Add(e.PrintLine(sep));
        chunks.Add(e.PrintLine(PadLeftRight("Subtotal", ((long)Math.Round(req.Subtotal)).ToString("N0", idCulture), width)));

        if (req.Discount > 0)
        {
            chunks.Add(e.PrintLine(PadLeftRight("Diskon", $"-{((long)Math.Round(req.Discount)).ToString("N0", idCulture)}", width)));
        }

        chunks.Add(e.SetStyles(PrintStyle.Bold));
        chunks.Add(e.PrintLine(PadLeftRight("TOTAL", $"Rp {((long)Math.Round(req.Total)).ToString("N0", idCulture)}", width)));
        chunks.Add(e.SetStyles(PrintStyle.None));

        if (!string.IsNullOrWhiteSpace(req.PaymentMethod))
        {
            chunks.Add(e.PrintLine(PadLeftRight("Bayar", req.PaymentMethod, width)));
        }
        if (req.PaidAmount.HasValue)
        {
            chunks.Add(e.PrintLine(PadLeftRight("Tunai", ((long)Math.Round(req.PaidAmount.Value)).ToString("N0", idCulture), width)));
        }
        if (req.ChangeAmount.HasValue)
        {
            chunks.Add(e.PrintLine(PadLeftRight("Kembali", ((long)Math.Round(req.ChangeAmount.Value)).ToString("N0", idCulture), width)));
        }

        chunks.Add(e.PrintLine(sep));
        chunks.Add(e.CenterAlign());
        chunks.Add(e.PrintLine("Terima kasih atas kunjungan Anda"));
        chunks.Add(e.PrintLine("\n\n"));

        if (req.CutPaper)
        {
            chunks.Add(e.PartialCut());
        }

        return ByteSplicer.Combine([.. chunks]);
    }

    private static string PadLeftRight(string left, string right, int width)
    {
        int space = width - left.Length - right.Length;
        return space < 1 ? $"{left} {right}" : left + new string(' ', space) + right;
    }
}
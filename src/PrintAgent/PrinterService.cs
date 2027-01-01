using System.Globalization;
using System.IO.Ports;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using ESCPOS_NET.Emitters;
using ESCPOS_NET.Utilities;
using Microsoft.Extensions.Logging;
using DrawingPrinterSettings = System.Drawing.Printing.PrinterSettings;

namespace PrintAgent;

public sealed record DiscoveredPrinterEndpoint(
    string Kind,
    string Target,
    string Label
);

public sealed record DiscoveryResponse(
    string OsPlatform,
    List<DiscoveredPrinterEndpoint> Endpoints,
    string? DefaultWindowsPrinter
);

public sealed class PrinterService(ILogger<PrinterService> logger)
{
    public async Task<DiscoveryResponse> DiscoverAsync(bool scanLan, int lanPort, CancellationToken ct)
    {
        var endpoints = new List<DiscoveredPrinterEndpoint>();

        foreach (string port in GetAllSerialPorts())
        {
            endpoints.Add(new DiscoveredPrinterEndpoint("serial", port, $"Serial / BT SPP ({port})"));
        }

        if (OperatingSystem.IsLinux() && Directory.Exists("/dev/usb"))
        {
            foreach (string lp in Directory.GetFiles("/dev/usb", "lp*").OrderBy(x => x))
            {
                endpoints.Add(new DiscoveredPrinterEndpoint("usb-raw", lp, $"USB Raw ({lp})"));
            }
        }

        string? defaultWindowsPrinter = null;
        if (OperatingSystem.IsWindows())
        {
            foreach (string name in DrawingPrinterSettings.InstalledPrinters.Cast<string>().OrderBy(x => x))
            {
                endpoints.Add(new DiscoveredPrinterEndpoint("windows-printer", name, $"Windows Printer ({name})"));
            }

            var doc = new DrawingPrinterSettings();
            if (doc.IsDefaultPrinter)
            {
                defaultWindowsPrinter = doc.PrinterName;
            }
        }

        if (scanLan)
        {
            foreach (string ip in await ScanLanPortAsync(lanPort, ct))
            {
                endpoints.Add(new DiscoveredPrinterEndpoint("network", $"{ip}:{lanPort}", $"Wi-Fi / LAN ({ip}:{lanPort})"));
            }
        }

        string osName = OperatingSystem.IsWindows() ? "Windows"
            : OperatingSystem.IsLinux() ? "Linux"
            : OperatingSystem.IsMacOS() ? "macOS"
            : "Other";

        return new DiscoveryResponse(osName, endpoints, defaultWindowsPrinter);
    }

    public async Task PrintReceiptAsync(PrintReceiptRequest req, PrinterSettings settings, CancellationToken ct)
    {
        byte[] payload = BuildReceiptBytes(req, settings.LineWidth);
        string mode = settings.Mode.Trim().ToLowerInvariant();

        switch (mode)
        {
            case "network":
                await SendTcpAsync(payload, settings.NetworkHost, settings.NetworkPort, ct);
                logger.LogInformation("Terkirim {bytes} byte via Wi-Fi/LAN ke {host}:{port}",
                    payload.Length, settings.NetworkHost, settings.NetworkPort);
                return;

            case "serial":
                await SendSerialAsync(payload, settings.SerialPortName, settings.SerialBaudRate, ct);
                logger.LogInformation("Terkirim {bytes} byte via Serial/BT ke {port} ({baud})",
                    payload.Length, settings.SerialPortName, settings.SerialBaudRate);
                return;

            case "usb-raw":
                await SendRawFileAsync(payload, settings.SerialPortName, ct);
                logger.LogInformation("Terkirim {bytes} byte via USB RAW ke {device}",
                    payload.Length, settings.SerialPortName);
                return;

            case "windows-printer":
                if (!OperatingSystem.IsWindows())
                {
                    throw new PlatformNotSupportedException("Mode windows-printer hanya tersedia di Windows.");
                }
                if (string.IsNullOrWhiteSpace(settings.WindowsPrinterName))
                {
                    throw new InvalidOperationException("WindowsPrinterName belum diisi.");
                }
                await Task.Run(() => RawWindowsPrinter.SendBytes(settings.WindowsPrinterName, payload), ct);
                logger.LogInformation("Terkirim {bytes} byte via Windows RAW ke printer '{printer}'",
                    payload.Length, settings.WindowsPrinterName);
                return;

            default:
                throw new InvalidOperationException($"Mode printer tidak didukung: {settings.Mode}");
        }
    }

    private static string[] GetAllSerialPorts()
    {
        var set = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (string p in SerialPort.GetPortNames())
        {
            if (!string.IsNullOrWhiteSpace(p))
            {
                set.Add(p);
            }
        }

        if (OperatingSystem.IsLinux() || OperatingSystem.IsMacOS())
        {
            string[] patterns = ["/dev/ttyUSB*", "/dev/ttyACM*", "/dev/rfcomm*", "/dev/cu.*"];
            foreach (string pattern in patterns)
            {
                string dir = Path.GetDirectoryName(pattern)!;
                string filter = Path.GetFileName(pattern);
                if (Directory.Exists(dir))
                {
                    foreach (string match in Directory.GetFiles(dir, filter))
                    {
                        set.Add(match);
                    }
                }
            }
        }

        return [.. set.OrderBy(x => x, StringComparer.OrdinalIgnoreCase)];
    }

    private static async Task<List<string>> ScanLanPortAsync(int port, CancellationToken ct)
    {
        var found = new List<string>();
        var lockObj = new Lock();

        string? localIpv4 = NetworkInterface.GetAllNetworkInterfaces()
            .Where(ni => ni.OperationalStatus == OperationalStatus.Up &&
                         ni.NetworkInterfaceType != NetworkInterfaceType.Loopback)
            .SelectMany(ni => ni.GetIPProperties().UnicastAddresses)
            .FirstOrDefault(ua => ua.Address.AddressFamily == AddressFamily.InterNetwork &&
                                   !IPAddress.IsLoopback(ua.Address))?
            .Address.ToString();

        if (string.IsNullOrWhiteSpace(localIpv4))
        {
            return found;
        }

        string[] octets = localIpv4.Split('.');
        if (octets.Length != 4)
        {
            return found;
        }

        string prefix = $"{octets[0]}.{octets[1]}.{octets[2]}";
        var tasks = new List<Task>(254);
        using var semaphore = new SemaphoreSlim(32);

        for (int i = 1; i <= 254; i++)
        {
            string candidateIp = $"{prefix}.{i}";
            tasks.Add(Task.Run(async () =>
            {
                await semaphore.WaitAsync(ct);
                try
                {
                    using var tcp = new TcpClient();
                    using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
                    cts.CancelAfter(TimeSpan.FromMilliseconds(180));

                    await tcp.ConnectAsync(candidateIp, port, cts.Token);
                    lock (lockObj)
                    {
                        found.Add(candidateIp);
                    }
                }
                catch
                {
                    // Abaikan host yang tidak membuka port target atau timeout
                }
                finally
                {
                    semaphore.Release();
                }
            }, ct));
        }

        await Task.WhenAll(tasks);
        return [.. found.OrderBy(ip => Version.TryParse(ip, out var v) ? v : new Version(0, 0, 0, 0))];
    }

    private static async Task SendTcpAsync(byte[] payload, string host, int port, CancellationToken ct)
    {
        using var client = new TcpClient();
        using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeoutCts.CancelAfter(TimeSpan.FromSeconds(5));

        await client.ConnectAsync(host, port, timeoutCts.Token);
        await using NetworkStream stream = client.GetStream();
        await stream.WriteAsync(payload, timeoutCts.Token);
        await stream.FlushAsync(timeoutCts.Token);
    }

    private static async Task SendSerialAsync(byte[] payload, string portName, int baudRate, CancellationToken ct)
    {
        using var port = new SerialPort(portName, baudRate)
        {
            WriteTimeout = 5000
        };

        port.Open();
        await port.BaseStream.WriteAsync(payload, ct);
        await port.BaseStream.FlushAsync(ct);
    }

    private static async Task SendRawFileAsync(byte[] payload, string devicePath, CancellationToken ct)
    {
        await using var fs = new FileStream(
            devicePath,
            FileMode.Open,
            FileAccess.Write,
            FileShare.ReadWrite);

        await fs.WriteAsync(payload, ct);
        await fs.FlushAsync(ct);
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

    private static class RawWindowsPrinter
    {
        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        private struct DocInfo1
        {
            [MarshalAs(UnmanagedType.LPWStr)] public string pDocName;
            [MarshalAs(UnmanagedType.LPWStr)] public string? pOutputFile;
            [MarshalAs(UnmanagedType.LPWStr)] public string pDataType;
        }

        [DllImport("winspool.drv", EntryPoint = "OpenPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
        private static extern bool OpenPrinter(string src, out IntPtr hPrinter, IntPtr pd);

        [DllImport("winspool.drv", EntryPoint = "ClosePrinter", SetLastError = true)]
        private static extern bool ClosePrinter(IntPtr hPrinter);

        [DllImport("winspool.drv", EntryPoint = "StartDocPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
        private static extern bool StartDocPrinter(IntPtr hPrinter, int level, ref DocInfo1 pDocInfo);

        [DllImport("winspool.drv", EntryPoint = "EndDocPrinter", SetLastError = true)]
        private static extern bool EndDocPrinter(IntPtr hPrinter);

        [DllImport("winspool.drv", EntryPoint = "StartPagePrinter", SetLastError = true)]
        private static extern bool StartPagePrinter(IntPtr hPrinter);

        [DllImport("winspool.drv", EntryPoint = "EndPagePrinter", SetLastError = true)]
        private static extern bool EndPagePrinter(IntPtr hPrinter);

        [DllImport("winspool.drv", EntryPoint = "WritePrinter", SetLastError = true)]
        private static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, int dwCount, out int dwWritten);

        public static void SendBytes(string printerName, byte[] data)
        {
            if (!OpenPrinter(printerName, out IntPtr hPrinter, IntPtr.Zero) || hPrinter == IntPtr.Zero)
            {
                throw new InvalidOperationException($"Gagal membuka printer Windows '{printerName}' (error {Marshal.GetLastWin32Error()}).");
            }

            try
            {
                var docInfo = new DocInfo1
                {
                    pDocName = "K4Petcare Receipt",
                    pOutputFile = null,
                    pDataType = "RAW"
                };

                if (!StartDocPrinter(hPrinter, 1, ref docInfo))
                {
                    throw new InvalidOperationException($"Gagal memulai dokumen cetak di '{printerName}' (error {Marshal.GetLastWin32Error()}).");
                }

                try
                {
                    if (!StartPagePrinter(hPrinter))
                    {
                        throw new InvalidOperationException($"Gagal memulai halaman cetak di '{printerName}' (error {Marshal.GetLastWin32Error()}).");
                    }

                    try
                    {
                        IntPtr unmanagedBytes = Marshal.AllocHGlobal(data.Length);
                        try
                        {
                            Marshal.Copy(data, 0, unmanagedBytes, data.Length);
                            if (!WritePrinter(hPrinter, unmanagedBytes, data.Length, out int written) || written != data.Length)
                            {
                                throw new InvalidOperationException($"Penulisan RAW ke '{printerName}' tidak lengkap ({written}/{data.Length} byte).");
                            }
                        }
                        finally
                        {
                            Marshal.FreeHGlobal(unmanagedBytes);
                        }
                    }
                    finally
                    {
                        EndPagePrinter(hPrinter);
                    }
                }
                finally
                {
                    EndDocPrinter(hPrinter);
                }
            }
            finally
            {
                ClosePrinter(hPrinter);
            }
        }
    }
}
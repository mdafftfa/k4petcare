using System.Text.Json;

namespace PrintAgent;

public sealed class PrintReceiptRequest
{
    public string ClinicName { get; set; } = "Klinik Hewan & Petshop Kaki Empat";
    public string? Address { get; set; }
    public string? ReceiptNumber { get; set; }
    public DateTime PrintedAt { get; set; } = DateTime.Now;
    public List<ReceiptItem> Items { get; set; } = [];
    public decimal Subtotal { get; set; }
    public decimal Discount { get; set; }
    public decimal Total { get; set; }
    public string? PaymentMethod { get; set; }
    public decimal? PaidAmount { get; set; }
    public decimal? ChangeAmount { get; set; }
    public bool CutPaper { get; set; } = true;
}

public sealed class ReceiptItem
{
    public string Name { get; set; } = string.Empty;
    public int Qty { get; set; } = 1;
    public decimal Price { get; set; }
}

public sealed class PrinterSettings
{
    // "network", "serial", "usb-raw", atau "windows-printer"
    public string Mode { get; set; } = "network";
    public string NetworkHost { get; set; } = "192.168.1.100";
    public int NetworkPort { get; set; } = 9100;
    public string SerialPortName { get; set; } = "COM3";
    public int SerialBaudRate { get; set; } = 9600;
    public string WindowsPrinterName { get; set; } = string.Empty;
    public int LineWidth { get; set; } = 32;
    public string ListenUrl { get; set; } = "http://127.0.0.1:5189";
}

public sealed class PrinterConfigStore
{
    private readonly string _configPath;
    private readonly Lock _gate = new();
    private PrinterSettings _current;

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        WriteIndented = true,
        PropertyNameCaseInsensitive = true
    };

    public PrinterConfigStore(PrinterSettings initialSettings)
    {
        string baseDir = AppContext.BaseDirectory;
        _configPath = Path.Combine(baseDir, "printer-config.json");

        if (File.Exists(_configPath))
        {
            var loaded = JsonSerializer.Deserialize<PrinterSettings>(File.ReadAllText(_configPath), JsonOpts);
            _current = loaded ?? initialSettings;
        }
        else
        {
            _current = initialSettings;
            Save(_current);
        }
    }

    public PrinterSettings GetCurrent()
    {
        lock (_gate)
        {
            return Clone(_current);
        }
    }

    public PrinterSettings Update(PrinterSettings updated)
    {
        lock (_gate)
        {
            string listenUrl = string.IsNullOrWhiteSpace(_current.ListenUrl)
                ? updated.ListenUrl
                : _current.ListenUrl;

            _current = new PrinterSettings
            {
                Mode = string.IsNullOrWhiteSpace(updated.Mode) ? "network" : updated.Mode.Trim(),
                NetworkHost = string.IsNullOrWhiteSpace(updated.NetworkHost) ? "192.168.1.100" : updated.NetworkHost.Trim(),
                NetworkPort = updated.NetworkPort > 0 ? updated.NetworkPort : 9100,
                SerialPortName = updated.SerialPortName.Trim(),
                SerialBaudRate = updated.SerialBaudRate > 0 ? updated.SerialBaudRate : 9600,
                WindowsPrinterName = updated.WindowsPrinterName.Trim(),
                LineWidth = updated.LineWidth is 32 or 48 ? updated.LineWidth : 32,
                ListenUrl = listenUrl
            };

            Save(_current);
            return Clone(_current);
        }
    }

    private void Save(PrinterSettings settings)
    {
        File.WriteAllText(_configPath, JsonSerializer.Serialize(settings, JsonOpts));
    }

    private static PrinterSettings Clone(PrinterSettings s) => new()
    {
        Mode = s.Mode,
        NetworkHost = s.NetworkHost,
        NetworkPort = s.NetworkPort,
        SerialPortName = s.SerialPortName,
        SerialBaudRate = s.SerialBaudRate,
        WindowsPrinterName = s.WindowsPrinterName,
        LineWidth = s.LineWidth,
        ListenUrl = s.ListenUrl
    };
}
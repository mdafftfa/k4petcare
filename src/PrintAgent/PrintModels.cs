namespace PrintAgent.Models;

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
    // "network" (ImmediateNetworkPrinter) atau "serial" (SerialPrinter untuk port COM)
    public string Mode { get; set; } = "network";
    public string NetworkHost { get; set; } = "192.168.1.100";
    public int NetworkPort { get; set; } = 9100;
    public string SerialPortName { get; set; } = "COM3";
    public int SerialBaudRate { get; set; } = 9600;
    public int LineWidth { get; set; } = 32; // 32 kolom untuk 58mm, 48 kolom untuk 80mm
    public string ListenUrl { get; set; } = "http://127.0.0.1:5189";
}

public sealed record ConnectedPrintersResponse(
    string[] WindowsPrinters,
    string[] SerialPorts,
    string? DefaultWindowsPrinter
);
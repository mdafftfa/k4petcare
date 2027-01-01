using K4PetCare.Application.Abstractions.Email;
using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Application.Abstractions.Storage;
using K4PetCare.Infrastructure.Email;
using K4PetCare.Infrastructure.Persistence;
using K4PetCare.Infrastructure.Persistence.Repositories;
using K4PetCare.Infrastructure.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace K4PetCare.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = DatabaseConnectionString.FromConfiguration(configuration);

        services.AddDbContext<K4PetCareDbContext>(options =>
            options.UseNpgsql(connectionString, npgsql =>
                npgsql.MigrationsAssembly(typeof(K4PetCareDbContext).Assembly.FullName)));

        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IPegawaiRepository, PegawaiRepository>();
        services.AddScoped<IPelangganRepository, PelangganRepository>();
        services.AddScoped<IHewanRepository, HewanRepository>();
        services.AddScoped<IProdukLayananRepository, ProdukLayananRepository>();
        services.AddScoped<IReservasiRepository, ReservasiRepository>();
        services.AddScoped<ITransaksiRepository, TransaksiRepository>();
        services.AddScoped<IRekamMedisRepository, RekamMedisRepository>();
        services.AddScoped<IDetailRekamMedisRepository, DetailRekamMedisRepository>();
        services.AddScoped<IDetailTransaksiRepository, DetailTransaksiRepository>();

        services.AddSingleton(R2StorageOptions.FromConfiguration(configuration));
        services.AddSingleton<IFileStorage, R2FileStorage>();

        services.AddSingleton(SmtpOptions.FromConfiguration(configuration));
        services.AddSingleton<IEmailSender, SmtpEmailSender>();

        return services;
    }
}

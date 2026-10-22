using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Aavora.Api.Data;
using Aavora.Api.DTOs;
using Aavora.Api.Services;
using Xunit;

namespace Aavora.ApiTests;

public class AavoraApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public AavoraApiTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task HealthEndpoint_ShouldReturnHealthyStatus()
    {
        var response = await _client.GetAsync("/health");
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var content = await response.Content.ReadAsStringAsync();
        content.Should().Contain("Healthy");
        content.Should().Contain("Joida, Uttara Kannada, Karnataka");
    }

    [Fact]
    public async Task PublicDiscovery_ShouldReturnJoidaDestinationsAndPropertiesWithoutAuth()
    {
        // 1. Destinations endpoint
        var destResponse = await _client.GetAsync("/api/v1/destinations");
        destResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var destinations = await destResponse.Content.ReadFromJsonAsync<List<DestinationDto>>();
        destinations.Should().NotBeNull();
        destinations.Should().Contain(d => d.Slug == "joida" && d.PropertiesCount >= 4);

        // 2. Properties endpoint
        var propResponse = await _client.GetAsync("/api/v1/properties?destination=joida");
        propResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var json = await propResponse.Content.ReadAsStringAsync();
        json.Should().Contain("River Mist Homestay");
        json.Should().Contain("Kali Canopy Nature Retreat");
    }

    [Fact]
    public async Task Authentication_ShouldAuthenticateDemoCustomerAndReturnJwt()
    {
        var loginRequest = new LoginRequest("customer@aavora.in", "Customer@123456");
        var response = await _client.PostAsJsonAsync("/api/v1/auth/login", loginRequest);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var authResponse = await response.Content.ReadFromJsonAsync<AuthResponse>();

        authResponse.Should().NotBeNull();
        authResponse!.Token.Should().NotBeNullOrWhiteSpace();
        authResponse.User.Email.Should().Be("customer@aavora.in");
        authResponse.User.Role.Should().Be("Customer");
    }

    [Fact]
    public async Task MultiTenant_Isolation_OwnerCanOnlySeeTheirOwnProperties()
    {
        // Owner 1 belongs to Joida Riverbank Hospitality (Org 1)
        var loginRequest = new LoginRequest("joidastays@aavora.in", "Owner@123456");
        var loginResponse = await _client.PostAsJsonAsync("/api/v1/auth/login", loginRequest);
        loginResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var auth = await loginResponse.Content.ReadFromJsonAsync<AuthResponse>();

        using var authedClient = _factory.CreateClient();
        authedClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);

        var ownerPropsResponse = await authedClient.GetAsync("/api/v1/owner/properties");
        ownerPropsResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var ownerProps = await ownerPropsResponse.Content.ReadFromJsonAsync<List<PropertySummaryDto>>();
        ownerProps.Should().NotBeNull();

        // Must contain Org 1's properties
        ownerProps!.Should().Contain(p => p.Name.Contains("River Mist Homestay"));
        ownerProps.Should().Contain(p => p.Name.Contains("Hornbill Riverside Cottage"));

        // Must NOT contain Org 2's properties (Kali Canopy Nature Retreat or Supaa Valley Camps)
        ownerProps.Should().NotContain(p => p.Name.Contains("Kali Canopy"));
        ownerProps.Should().NotContain(p => p.Name.Contains("Supaa Valley"));
    }

    [Fact]
    public async Task BookingEngine_DoubleBookingPrevention_ShouldRejectOverlappingExclusiveStay()
    {
        using var scope = _factory.Services.CreateScope();
        var bookingEngine = scope.ServiceProvider.GetRequiredService<IBookingEngine>();
        var db = scope.ServiceProvider.GetRequiredService<AavoraDbContext>();

        var property = await db.Properties.FirstAsync(p => p.Slug.Contains("river-mist"));
        var unit = await db.AccommodationUnits.FirstAsync(u => u.PropertyId == property.Id && u.Name.Contains("Riverside Family Suite"));
        var customer = await db.Users.FirstAsync(u => u.Email == "customer@aavora.in");

        // Use a unique future window for each test execution to ensure test idempotency
        var randomOffset = Random.Shared.Next(100, 5000);
        var checkIn1 = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(randomOffset));
        var checkOut1 = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(randomOffset + 3));

        // 1. Create first reservation
        var req1 = new CreateBookingRequest(
            property.Id,
            unit.Id,
            checkIn1,
            checkOut1,
            2,
            "Primary Guest",
            "guest@aavora.in",
            "+91 99999 11111",
            "Late check-in"
        );

        var booking1 = await bookingEngine.CreateBookingAsync(req1, customer.Id);
        booking1.Should().NotBeNull();
        booking1.Status.Should().Be("Confirmed");

        // 2. Attempt overlapping reservation [checkIn1 + 1, checkOut1 + 1)
        var checkIn2 = checkIn1.AddDays(1);
        var checkOut2 = checkOut1.AddDays(1);

        var req2 = new CreateBookingRequest(
            property.Id,
            unit.Id,
            checkIn2,
            checkOut2,
            2,
            "Second Guest",
            "second@aavora.in",
            "+91 99999 22222",
            null
        );

        Func<Task> overlappingAttempt = async () => await bookingEngine.CreateBookingAsync(req2, customer.Id);
        await overlappingAttempt.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*no longer available*");

        // 3. Half-open stay interval rule: Guest 3 checking in exactly on checkOut1 (Day 33) MUST SUCCEED
        var checkIn3 = checkOut1;
        var checkOut3 = checkIn3.AddDays(2);

        var req3 = new CreateBookingRequest(
            property.Id,
            unit.Id,
            checkIn3,
            checkOut3,
            2,
            "Third Guest",
            "third@aavora.in",
            "+91 99999 33333",
            null
        );

        var booking3 = await bookingEngine.CreateBookingAsync(req3, customer.Id);
        booking3.Should().NotBeNull();
        booking3.Status.Should().Be("Confirmed");
    }

    [Fact]
    public async Task QuoteCalculation_ShouldCalculateAccurateNightsAndGst()
    {
        using var scope = _factory.Services.CreateScope();
        var bookingEngine = scope.ServiceProvider.GetRequiredService<IBookingEngine>();
        var db = scope.ServiceProvider.GetRequiredService<AavoraDbContext>();

        var property = await db.Properties.FirstAsync(p => p.Slug.Contains("river-mist"));
        var unit = await db.AccommodationUnits.FirstAsync(u => u.PropertyId == property.Id && u.Name.Contains("Heritage Betel Grove"));

        var randomOffset = Random.Shared.Next(100, 5000);
        var checkIn = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(randomOffset));
        var checkOut = checkIn.AddDays(3); // 3 nights

        var quote = await bookingEngine.CalculateQuoteAsync(property.Id, unit.Id, checkIn, checkOut, 2);

        quote.TotalNights.Should().Be(3);
        quote.Subtotal.Should().Be(2800m * 3); // 8400
        quote.TaxAmount.Should().Be(Math.Round(8400m * 0.12m, 2)); // 12% GST = 1008
        quote.TotalPayable.Should().Be(8400m + 1008m); // 9408
        quote.IsAvailable.Should().BeTrue();
    }
}

using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Aavora.Api.Domain;

namespace Aavora.Api.Services;

public interface IJwtService
{
    string GenerateToken(User user, IEnumerable<Guid>? organizationIds = null);
}

public class JwtService : IJwtService
{
    private readonly IConfiguration _config;

    public JwtService(IConfiguration config)
    {
        _config = config;
    }

    public string GenerateToken(User user, IEnumerable<Guid>? organizationIds = null)
    {
        var secret = _config["Jwt:Secret"] ?? "AavoraMasterSecretKeyForAccommodationBooking2026SecureLongString!";
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim("name", user.FullName),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("preferred_language", user.PreferredLanguage)
        };

        if (organizationIds != null)
        {
            foreach (var orgId in organizationIds)
            {
                claims.Add(new Claim("org_id", orgId.ToString()));
            }
        }

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"] ?? "AavoraApi",
            audience: _config["Jwt:Audience"] ?? "AavoraWeb",
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using PsyLink.API.Authorization;

namespace PsyLink.API.Middlewares;

public sealed class DevelopmentRoleMiddleware(RequestDelegate next)
{
    private const string RoleHeaderName = "X-Dev-Role";

    private static readonly Dictionary<string, (string Name, string Id)> AllowedRoles =
        new(StringComparer.OrdinalIgnoreCase)
        {
            [Roles.SuperAdmin] = (Roles.SuperAdmin, "71d10ee2-e87e-49dd-8d2c-f04d104aacf8"),
            [Roles.Admin] = (Roles.Admin, "8c1aeefe-de23-4f29-bfdb-d07e27860636"),
            [Roles.User] = (Roles.User, "0ad2e08d-c145-4949-8720-b4a11f286bb7"),
            [Roles.Psychologist] = (Roles.Psychologist, "7c97e41d-f5e6-454d-865f-2878e0013f4b"),
            [Roles.Patient] = (Roles.Patient, "15949e08-c62-4529-a2a1-f41bf96b59dd")
        };

    public async Task InvokeAsync(HttpContext context)
    {
        if (!context.Request.Headers.TryGetValue(RoleHeaderName, out var values))
        {
            await next(context);
            return;
        }

        var roleName = values.Count == 1 ? values[0]?.Trim() : null;
        if (string.IsNullOrWhiteSpace(roleName) ||
            !AllowedRoles.TryGetValue(roleName, out var role))
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(
                new ProblemDetails
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Invalid development role",
                    Detail = "X-Dev-Role must be one of SUPER_ADMIN, ADMIN, USER, PSYCHOLOGIST, or PATIENT.",
                    Instance = context.Request.Path
                },
                context.RequestAborted);
            return;
        }

        var isAuthenticated = context.User.Identity?.IsAuthenticated == true;
        var incomingUserId = context.User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? context.User.FindFirstValue("sub");
        if (!isAuthenticated ||
            !Guid.TryParse(incomingUserId, out var userId) ||
            userId == Guid.Empty)
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            await context.Response.WriteAsJsonAsync(
                new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Authentication required",
                    Detail = "X-Dev-Role can only override the role of a user authenticated with a valid bearer token.",
                    Instance = context.Request.Path
                },
                context.RequestAborted);
            return;
        }

        var incomingTenantId = context.User.FindFirstValue("tenant_id")
            ?? context.User.FindFirstValue("TenantId");
        if (!Guid.TryParse(incomingTenantId, out var authenticatedTenantId) ||
            authenticatedTenantId == Guid.Empty)
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            await context.Response.WriteAsJsonAsync(
                new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Invalid authenticated tenant",
                    Detail = "The bearer token must contain a valid tenant_id claim.",
                    Instance = context.Request.Path
                },
                context.RequestAborted);
            return;
        }

        var tenantHeader = context.Request.Headers["X-Dev-Tenant-Id"].FirstOrDefault()?.Trim();
        if (!string.IsNullOrWhiteSpace(tenantHeader) &&
            (!Guid.TryParse(tenantHeader, out var requestedTenantId) ||
             requestedTenantId != authenticatedTenantId))
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(
                new ProblemDetails
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Development tenant does not match the bearer token",
                    Detail = "X-Dev-Tenant-Id must match the authenticated tenant_id claim.",
                    Instance = context.Request.Path
                },
                context.RequestAborted);
            return;
        }

        var claims = context.User.Claims
            .Where(claim =>
                !claim.Type.Equals(ClaimTypes.Role, StringComparison.OrdinalIgnoreCase) &&
                !claim.Type.Equals("role", StringComparison.OrdinalIgnoreCase) &&
                !claim.Type.Equals("roles", StringComparison.OrdinalIgnoreCase) &&
                !claim.Type.Equals("role_id", StringComparison.OrdinalIgnoreCase))
            .ToList();

        claims.RemoveAll(claim =>
            claim.Type.Equals(ClaimTypes.NameIdentifier, StringComparison.OrdinalIgnoreCase));
        claims.Add(new Claim(ClaimTypes.NameIdentifier, userId.ToString()));

        claims.RemoveAll(claim =>
            claim.Type.Equals("tenant_id", StringComparison.OrdinalIgnoreCase) ||
            claim.Type.Equals("TenantId", StringComparison.OrdinalIgnoreCase));

        claims.Add(new Claim("tenant_id", authenticatedTenantId.ToString()));
        claims.Add(new Claim("TenantId", authenticatedTenantId.ToString()));
        claims.Add(new Claim(ClaimTypes.Role, role.Name));
        claims.Add(new Claim("role", role.Name));
        claims.Add(new Claim("role_id", role.Id));

        context.User = new ClaimsPrincipal(
            new ClaimsIdentity(
                claims,
                authenticationType: "DevelopmentRole",
                nameType: ClaimTypes.Name,
                roleType: ClaimTypes.Role));

        await next(context);
    }
}

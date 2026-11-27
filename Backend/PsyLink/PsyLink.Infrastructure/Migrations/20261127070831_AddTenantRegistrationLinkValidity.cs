using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PsyLink.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddTenantRegistrationLinkValidity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "link_token_valid_from",
                table: "tenants",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "link_token_valid_to",
                table: "tenants",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.Sql(
                @"UPDATE tenants
                  SET link_token_valid_from = CURRENT_TIMESTAMP,
                      link_token_valid_to = CURRENT_TIMESTAMP + INTERVAL '30 days'
                  WHERE link_token IS NOT NULL AND btrim(link_token) <> '';");

            migrationBuilder.CreateIndex(
                name: "IX_tenants_link_token",
                table: "tenants",
                column: "link_token",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_tenants_link_token",
                table: "tenants");

            migrationBuilder.DropColumn(
                name: "link_token_valid_from",
                table: "tenants");

            migrationBuilder.DropColumn(
                name: "link_token_valid_to",
                table: "tenants");
        }
    }
}

using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PsyLink.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class PhoneNumberUpdate2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_phone_numbers_users_user_id",
                table: "phone_numbers");

            migrationBuilder.AddForeignKey(
                name: "FK_phone_numbers_users_user_id",
                table: "phone_numbers",
                column: "user_id",
                principalTable: "users",
                principalColumn: "user_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_phone_numbers_users_user_id",
                table: "phone_numbers");

            migrationBuilder.AddForeignKey(
                name: "FK_phone_numbers_users_user_id",
                table: "phone_numbers",
                column: "user_id",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}

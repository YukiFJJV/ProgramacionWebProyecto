using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PsyLink.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class MakeAppointmentPatientOptional : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<Guid>(
                name: "patient_id",
                table: "appointments",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM appointments WHERE patient_id IS NULL) THEN
                        RAISE EXCEPTION 'Cannot make appointments.patient_id required while unassigned appointments exist.';
                    END IF;
                END $$;
                """);

            migrationBuilder.AlterColumn<Guid>(
                name: "patient_id",
                table: "appointments",
                type: "uuid",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);
        }
    }
}

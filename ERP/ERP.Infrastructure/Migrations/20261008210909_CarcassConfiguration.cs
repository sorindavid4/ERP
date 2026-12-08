using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ERP.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class CarcassConfiguration : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Carcasses_Slaughters_SlaughterId",
                table: "Carcasses");

            migrationBuilder.DropForeignKey(
                name: "FK_SlaughterShipment_Shipments_ShipmentId",
                table: "SlaughterShipment");

            migrationBuilder.DropForeignKey(
                name: "FK_SlaughterShipment_Slaughters_SlaughterId",
                table: "SlaughterShipment");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SlaughterShipment",
                table: "SlaughterShipment");

            migrationBuilder.RenameTable(
                name: "SlaughterShipment",
                newName: "SlaughterShipments");

            migrationBuilder.RenameIndex(
                name: "IX_SlaughterShipment_SlaughterId",
                table: "SlaughterShipments",
                newName: "IX_SlaughterShipments_SlaughterId");

            migrationBuilder.RenameIndex(
                name: "IX_SlaughterShipment_ShipmentId",
                table: "SlaughterShipments",
                newName: "IX_SlaughterShipments_ShipmentId");

            migrationBuilder.AlterColumn<Guid>(
                name: "Id",
                table: "Carcasses",
                type: "uniqueidentifier",
                nullable: false,
                defaultValueSql: "NEWSEQUENTIALID()",
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SlaughterShipments",
                table: "SlaughterShipments",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Carcasses_Slaughters_SlaughterId",
                table: "Carcasses",
                column: "SlaughterId",
                principalTable: "Slaughters",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SlaughterShipments_Shipments_ShipmentId",
                table: "SlaughterShipments",
                column: "ShipmentId",
                principalTable: "Shipments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SlaughterShipments_Slaughters_SlaughterId",
                table: "SlaughterShipments",
                column: "SlaughterId",
                principalTable: "Slaughters",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Carcasses_Slaughters_SlaughterId",
                table: "Carcasses");

            migrationBuilder.DropForeignKey(
                name: "FK_SlaughterShipments_Shipments_ShipmentId",
                table: "SlaughterShipments");

            migrationBuilder.DropForeignKey(
                name: "FK_SlaughterShipments_Slaughters_SlaughterId",
                table: "SlaughterShipments");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SlaughterShipments",
                table: "SlaughterShipments");

            migrationBuilder.RenameTable(
                name: "SlaughterShipments",
                newName: "SlaughterShipment");

            migrationBuilder.RenameIndex(
                name: "IX_SlaughterShipments_SlaughterId",
                table: "SlaughterShipment",
                newName: "IX_SlaughterShipment_SlaughterId");

            migrationBuilder.RenameIndex(
                name: "IX_SlaughterShipments_ShipmentId",
                table: "SlaughterShipment",
                newName: "IX_SlaughterShipment_ShipmentId");

            migrationBuilder.AlterColumn<Guid>(
                name: "Id",
                table: "Carcasses",
                type: "uniqueidentifier",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldDefaultValueSql: "NEWSEQUENTIALID()");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SlaughterShipment",
                table: "SlaughterShipment",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Carcasses_Slaughters_SlaughterId",
                table: "Carcasses",
                column: "SlaughterId",
                principalTable: "Slaughters",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_SlaughterShipment_Shipments_ShipmentId",
                table: "SlaughterShipment",
                column: "ShipmentId",
                principalTable: "Shipments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SlaughterShipment_Slaughters_SlaughterId",
                table: "SlaughterShipment",
                column: "SlaughterId",
                principalTable: "Slaughters",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}

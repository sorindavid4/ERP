using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ERP.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Cuttings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Cuttings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false, defaultValueSql: "NEWSEQUENTIALID()"),
                    LotId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CuttingDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Cuttings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Cuttings_Lots_LotId",
                        column: x => x.LotId,
                        principalTable: "Lots",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "CuttingCarcasses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false, defaultValueSql: "NEWSEQUENTIALID()"),
                    CuttingId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CarcassId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Weight = table.Column<decimal>(type: "decimal(18,3)", precision: 18, scale: 3, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CuttingCarcasses", x => x.Id);
                    table.CheckConstraint("CK_CuttingCarcasses_Weight_Positive", "[Weight] > 0");
                    table.ForeignKey(
                        name: "FK_CuttingCarcasses_Carcasses_CarcassId",
                        column: x => x.CarcassId,
                        principalTable: "Carcasses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CuttingCarcasses_Cuttings_CuttingId",
                        column: x => x.CuttingId,
                        principalTable: "Cuttings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "CuttingOutputs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false, defaultValueSql: "NEWSEQUENTIALID()"),
                    CuttingId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProductId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(18,3)", precision: 18, scale: 3, nullable: false),
                    Weight = table.Column<decimal>(type: "decimal(18,3)", precision: 18, scale: 3, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CuttingOutputs", x => x.Id);
                    table.CheckConstraint("CK_CuttingOutputs_Quantity_Positive", "[Quantity] > 0");
                    table.ForeignKey(
                        name: "FK_CuttingOutputs_Cuttings_CuttingId",
                        column: x => x.CuttingId,
                        principalTable: "Cuttings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CuttingOutputs_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CuttingCarcasses_CarcassId",
                table: "CuttingCarcasses",
                column: "CarcassId");

            migrationBuilder.CreateIndex(
                name: "IX_CuttingCarcasses_CuttingId_CarcassId",
                table: "CuttingCarcasses",
                columns: new[] { "CuttingId", "CarcassId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CuttingOutputs_CuttingId_ProductId",
                table: "CuttingOutputs",
                columns: new[] { "CuttingId", "ProductId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CuttingOutputs_ProductId",
                table: "CuttingOutputs",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_Cuttings_CuttingDate",
                table: "Cuttings",
                column: "CuttingDate");

            migrationBuilder.CreateIndex(
                name: "IX_Cuttings_LotId",
                table: "Cuttings",
                column: "LotId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CuttingCarcasses");

            migrationBuilder.DropTable(
                name: "CuttingOutputs");

            migrationBuilder.DropTable(
                name: "Cuttings");
        }
    }
}

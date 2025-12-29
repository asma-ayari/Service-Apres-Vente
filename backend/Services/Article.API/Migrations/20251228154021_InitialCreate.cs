using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Article.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Articles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Reference = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Category = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    WarrantyMonths = table.Column<int>(type: "int", nullable: false),
                    Brand = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Model = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Articles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ClientArticles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ClientId = table.Column<int>(type: "int", nullable: false),
                    ArticleId = table.Column<int>(type: "int", nullable: false),
                    PurchaseDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SerialNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    InvoiceNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientArticles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ClientArticles_Articles_ArticleId",
                        column: x => x.ArticleId,
                        principalTable: "Articles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Articles",
                columns: new[] { "Id", "Brand", "Category", "CreatedAt", "Description", "ImageUrl", "IsActive", "Model", "Name", "Price", "Reference", "WarrantyMonths" },
                values: new object[,]
                {
                    { 1, "Grohe", "Sanitaire", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Robinet mitigeur pour cuisine en acier inoxydable chromé, bec haut pivotant 360°", null, true, "Eurosmart", "Robinet Mitigeur Cuisine Chrome", 150.00m, "SAN-ROB-001", 24 },
                    { 2, "Vaillant", "Chauffage", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chaudière à gaz murale à condensation 24kW, rendement 94%, écran LCD", null, true, "EcoTEC Plus", "Chaudière Gaz Murale Condensation", 2500.00m, "CHAUF-CHAUD-001", 36 },
                    { 3, "Ideal Standard", "Sanitaire", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Lavabo suspendu en céramique blanche, dimensions 60x45cm, avec trop-plein", null, true, "Connect", "Lavabo Suspendu Céramique Blanc", 220.00m, "SAN-LAV-001", 12 },
                    { 4, "Ferroli", "Chauffage", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Radiateur en aluminium blanc 10 éléments, hauteur 60cm, puissance 1400W", null, true, "Europa", "Radiateur Aluminium Blanc", 380.00m, "CHAUF-RAD-001", 24 },
                    { 5, "Hansgrohe", "Sanitaire", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Colonne de douche complète avec mitigeur thermostatique, douchette et pommeau de tête", null, true, "Crometta", "Colonne de Douche Thermostatique", 450.00m, "SAN-DOUCH-001", 36 },
                    { 6, "Honeywell", "Chauffage", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Thermostat d'ambiance programmable digital, 7 jours, écran tactile", null, true, "T6", "Thermostat Programmable Digital", 95.00m, "CHAUF-THERMO-001", 24 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Articles_Reference",
                table: "Articles",
                column: "Reference",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_ArticleId",
                table: "ClientArticles",
                column: "ArticleId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_ClientId",
                table: "ClientArticles",
                column: "ClientId");

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_PurchaseDate",
                table: "ClientArticles",
                column: "PurchaseDate");

            migrationBuilder.CreateIndex(
                name: "IX_ClientArticles_SerialNumber",
                table: "ClientArticles",
                column: "SerialNumber",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ClientArticles");

            migrationBuilder.DropTable(
                name: "Articles");
        }
    }
}

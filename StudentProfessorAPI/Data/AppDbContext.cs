using StudentProfessorAPI.Models.Domain;
using Microsoft.EntityFrameworkCore; // EF Core base classes & types

namespace StudentProfessorAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Professor> Professors { get; set; } // DbSet for Professors Table
        public DbSet<Student> Students { get; set; } // DbSet for Students Table

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Professor ↔ Students (1-to-many)
            modelBuilder.Entity<Professor>()
                .HasMany(p => p.Students) // A Professor has many Students
                .WithOne(s => s.Professor) // A Student has one Professor
                .HasForeignKey(s => s.ProfessorId) // The foreign key property on Student is ProfessorId
                .OnDelete(DeleteBehavior.Restrict);

            // Ensure unique emails
            modelBuilder.Entity<Professor>()
                .HasIndex(p => p.Email)
                .IsUnique();

            modelBuilder.Entity<Student>()
                .HasIndex(s => s.Email)
                .IsUnique();

            base.OnModelCreating(modelBuilder);
        }
    }
}

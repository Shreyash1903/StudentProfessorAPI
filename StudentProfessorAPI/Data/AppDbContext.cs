using StudentProfessorAPI.Models.Domain;
using Microsoft.EntityFrameworkCore;

namespace StudentProfessorAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Professor> Professors { get; set; }
        public DbSet<Student> Students { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Professor ↔ Students (1-to-many)
            modelBuilder.Entity<Professor>()
                .HasMany(p => p.Students)
                .WithOne(s => s.Professor)
                .HasForeignKey(s => s.ProfessorId)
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

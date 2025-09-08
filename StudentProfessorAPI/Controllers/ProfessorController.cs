using Microsoft.AspNetCore.Authorization; // [Authorize] attributes for auth
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;     // EF Core extensions like Include()
using StudentProfessorAPI.Data;          // AppDbContext
using StudentProfessorAPI.Models.Domain; // Professor & Student entities

namespace StudentProfessorAPI.Controllers
{
    // URL : /api/Professor
    [Route("api/[controller]")]         // Base route => "Professor"
    [ApiController]
    [Authorize]                         // Require authentication for all actions
    public class ProfessorController : ControllerBase
    {
        private readonly AppDbContext dbContext;

        public ProfessorController(AppDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        // GET: api/Professor
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var professors = await dbContext.Professors
                    .Select(p => new
                    {
                        p.Id,
                        p.FullName,
                        p.Email,
                        p.Role
                    })
                    .ToListAsync();

                return Ok(professors);   // 200 with list
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // GET: api/Professor/{id}/students
        // Students for a specific professor
        [HttpGet("{id:int}/students")]
        public async Task<IActionResult> GetStudents(int id)
        {
            var professor = await dbContext.Professors
                .Include(p => p.Students)       // Eager load related Students
                .FirstOrDefaultAsync(p => p.Id == id);

            if (professor == null)
                return NotFound("Professor not found.");

            var result = new
            {
                professor.Id,
                professor.FullName,
                professor.Email,
                Students = professor.Students.Select(s => new
                {
                    s.Id,
                    s.FullName,
                    s.Email,
                    s.Role
                })
            };

            return Ok(result);
        }

        // POST: api/Professor - Only Admins can create professors
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProfessor([FromBody] CreateProfessorRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                if (string.IsNullOrWhiteSpace(request?.FullName) ||
                    string.IsNullOrWhiteSpace(request?.Email) ||
                    string.IsNullOrWhiteSpace(request?.Password))
                {
                    return BadRequest("FullName, Email, and Password are required.");
                }

                // Check if email already exists
                var emailExists = await dbContext.Professors.AnyAsync(p => p.Email == request.Email.Trim().ToLower()) ||
                                 await dbContext.Students.AnyAsync(s => s.Email == request.Email.Trim().ToLower());

                if (emailExists)
                    return BadRequest("Email already exists.");

                var professor = new Professor
                {
                    FullName = request.FullName.Trim(),
                    Email = request.Email.Trim().ToLower(),
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                    Role = "Professor"
                };

                dbContext.Professors.Add(professor);
                await dbContext.SaveChangesAsync();

                return Ok(new
                {
                    professor.Id,
                    professor.FullName,
                    professor.Email,
                    professor.Role
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // DELETE: api/Professor/{id} - Only Admins can delete professors
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var professor = await dbContext.Professors.FindAsync(id);
            if (professor == null) return NotFound("Professor not found.");

            // Check if professor has students
            var hasStudents = await dbContext.Students.AnyAsync(s => s.ProfessorId == id);
            if (hasStudents)
                return BadRequest("Cannot delete professor with assigned students.");

            dbContext.Professors.Remove(professor);
            await dbContext.SaveChangesAsync();
            return Ok("Professor deleted.");
        }
    }
    public class CreateProfessorRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;

    }
}

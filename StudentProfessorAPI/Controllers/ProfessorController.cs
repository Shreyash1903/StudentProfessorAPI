using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentProfessorAPI.Data;
using StudentProfessorAPI.Models.Domain;

namespace StudentProfessorAPI.Controllers
{
    // URL : /api/Professor
    [Route("api/[controller]")]
    [ApiController]
    public class ProfessorController : ControllerBase
    {
        private readonly AppDbContext dbContext;

        public ProfessorController(AppDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        // GET: api/Professor
        [HttpGet]
        public IActionResult GetAll()
        {
            try
            {
                var professors = dbContext.Professors
                    .Select(p => new
                    {
                        p.Id,
                        p.FullName,
                        p.Email,
                        p.Role
                    })
                    .ToList();

                return Ok(professors);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // GET: api/Professor/{id}/students
        [HttpGet("{id:int}/students")]
        public IActionResult GetStudents(int id)
        {
            var professor = dbContext.Professors
                .Include(p => p.Students)
                .FirstOrDefault(p => p.Id == id);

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

        // POST: api/Professor
        [HttpPost]
        public IActionResult CreateProfessor([FromBody] CreateProfessorRequest request)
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
                var emailExists = dbContext.Professors.Any(p => p.Email == request.Email.Trim().ToLower()) ||
                                 dbContext.Students.Any(s => s.Email == request.Email.Trim().ToLower());
                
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
                dbContext.SaveChanges();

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

        // DELETE: api/Professor/{id}
        [HttpDelete("{id:int}")]
        public IActionResult Delete(int id)
        {
            var professor = dbContext.Professors.Find(id);
            if (professor == null) return NotFound("Professor not found.");

            // Check if professor has students
            var hasStudents = dbContext.Students.Any(s => s.ProfessorId == id);
            if (hasStudents)
                return BadRequest("Cannot delete professor with assigned students.");

            dbContext.Professors.Remove(professor);
            dbContext.SaveChanges();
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

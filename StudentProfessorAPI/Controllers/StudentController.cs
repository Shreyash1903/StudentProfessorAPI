using Microsoft.AspNetCore.Authorization;  // Role-based protection
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;       // For async methods
using StudentProfessorAPI.Data;            // AppDbContext
using StudentProfessorAPI.Models.Domain;   // Student entity

namespace StudentProfessorAPI.Controllers
{
    // URL : /api/Student
    [Route("api/[controller]")]            // Base route => "Student"
    [ApiController]                        // API conveniences
    // [Authorize]                            // Require authentication for all actions - TEMPORARILY DISABLED
    public class StudentController : ControllerBase
    {
        private readonly AppDbContext dbContext;

        public StudentController(AppDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        // Create a Student - Only Professors and Admins can create students
        [HttpPost]   // POST /api/Student
        [Authorize(Roles = "Professor,Admin")] // Professors and Admins may create students
        public async Task<IActionResult> Create([FromBody] CreateStudentRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request?.FullName) ||
                    string.IsNullOrWhiteSpace(request?.Email) ||
                    string.IsNullOrWhiteSpace(request?.Password))
                {
                    return BadRequest("FullName, Email, and Password are required.");
                }

                var professor = await dbContext.Professors.FindAsync(request.ProfessorId);
                if (professor == null) return NotFound("Professor not found.");

                // Check if email already exists
                var emailExists = await dbContext.Students.AnyAsync(s => s.Email == request.Email.Trim().ToLower()) ||
                                 await dbContext.Professors.AnyAsync(p => p.Email == request.Email.Trim().ToLower());

                if (emailExists)
                    return BadRequest("Email already exists.");

                var student = new Student
                {
                    FullName = request.FullName.Trim(),
                    Email = request.Email.Trim().ToLower(),
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                    Role = "Student",
                    ProfessorId = request.ProfessorId
                };

                dbContext.Students.Add(student);
                await dbContext.SaveChangesAsync();

                return Ok(new
                {
                    student.Id,
                    student.FullName,
                    student.Email,
                    student.Role,
                    student.ProfessorId
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // Get all students
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var students = await dbContext.Students
                    .Select(s => new
                    {
                        s.Id,
                        s.FullName,
                        s.Email,
                        s.Role,
                        s.ProfessorId
                    })
                    .ToListAsync();

                return Ok(students);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // Delete a Student - Only Professors and Admins can delete students
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Professor,Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var student = await dbContext.Students.FindAsync(id);
            if (student == null) return NotFound();

            dbContext.Students.Remove(student);
            await dbContext.SaveChangesAsync();
            return Ok("Student deleted.");
        }

        // Transfer a Student to another Professor - Only Professors and Admins can transfer students
        [HttpPut("transfer")]   // PUT /api/Student/transfer?studentId=...&newProfessorId=...
        [Authorize(Roles = "Professor,Admin")]
        public async Task<IActionResult> Transfer(int studentId, int newProfessorId)
        {
            var student = await dbContext.Students.FindAsync(studentId);
            if (student == null) return NotFound("Student not found.");

            var professor = await dbContext.Professors.FindAsync(newProfessorId);
            if (professor == null) return NotFound("Professor not found.");

            student.ProfessorId = newProfessorId;
            await dbContext.SaveChangesAsync();

            return Ok("Student Transferred.");
        }
    }

    public class CreateStudentRequest       // DTO to create a student
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public int ProfessorId { get; set; }
    }
}

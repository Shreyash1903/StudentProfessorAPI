using Microsoft.AspNetCore.Mvc;
using StudentProfessorAPI.Data;
using StudentProfessorAPI.Models.Domain;

namespace StudentProfessorAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentController : ControllerBase
    {
        private readonly AppDbContext dbContext;

        public StudentController(AppDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        // Create a Student
        [HttpPost]
        public IActionResult Create([FromBody] CreateStudentRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request?.FullName) || 
                    string.IsNullOrWhiteSpace(request?.Email) ||
                    string.IsNullOrWhiteSpace(request?.Password))
                {
                    return BadRequest("FullName, Email, and Password are required.");
                }

                var professor = dbContext.Professors.Find(request.ProfessorId);
                if (professor == null) return NotFound("Professor not found.");

                // Check if email already exists
                var emailExists = dbContext.Students.Any(s => s.Email == request.Email.Trim().ToLower()) ||
                                 dbContext.Professors.Any(p => p.Email == request.Email.Trim().ToLower());
                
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
                dbContext.SaveChanges();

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
        public IActionResult GetAll()
        {
            try
            {
                var students = dbContext.Students
                    .Select(s => new
                    {
                        s.Id,
                        s.FullName,
                        s.Email,
                        s.Role,
                        s.ProfessorId
                    })
                    .ToList();

                return Ok(students);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // Delete a Student
        [HttpDelete("{id:int}")]
        public IActionResult Delete(int id)
        {
            var student = dbContext.Students.Find(id);
            if (student == null) return NotFound();

            dbContext.Students.Remove(student);
            dbContext.SaveChanges();
            return Ok("Student deleted.");
        }

        // Transfer a Student to another Professor
        [HttpPut("transfer")]
        public IActionResult Transfer(int studentId, int newProfessorId)
        {
            var student = dbContext.Students.Find(studentId);
            if (student == null) return NotFound("Student not found.");

            var professor = dbContext.Professors.Find(newProfessorId);
            if (professor == null) return NotFound("Professor not found.");

            student.ProfessorId = newProfessorId;
            dbContext.SaveChanges();

            return Ok("Student transferred.");
        }
    }

    public class CreateStudentRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public int ProfessorId { get; set; }
    }
}

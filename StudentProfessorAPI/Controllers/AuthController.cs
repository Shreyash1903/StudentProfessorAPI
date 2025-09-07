using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using StudentProfessorAPI.Data;
using StudentProfessorAPI.Models;
using StudentProfessorAPI.Models.Domain;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace StudentProfessorAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext dbContext;
        private readonly IConfiguration config;

        public AuthController(AppDbContext dbContext, IConfiguration config)
        {
            this.dbContext = dbContext;
            this.config = config;
        }

        // POST: api/Auth/Register
        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterRequest request)
        {
            try
            {
                // Check if the model state is valid
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                // Validate required fields
                if (string.IsNullOrWhiteSpace(request?.FullName) ||
                    string.IsNullOrWhiteSpace(request?.Email) ||
                    string.IsNullOrWhiteSpace(request?.Password) ||
                    string.IsNullOrWhiteSpace(request?.Role))
                {
                    return BadRequest("All fields (FullName, Email, Password, Role) are required.");
                }

                // Validate role
                if (request.Role != "Student" && request.Role != "Professor")
                {
                    return BadRequest("Role must be either 'Student' or 'Professor'.");
                }

                var email = request.Email.Trim().ToLower();

                // Check if user already exists in either table
                var professorExists = dbContext.Professors.Any(p => p.Email == email);
                var studentExists = dbContext.Students.Any(s => s.Email == email);

                if (professorExists || studentExists)
                    return BadRequest("User already exists.");

                if (request.Role == "Professor")
                {
                    var professor = new Professor
                    {
                        FullName = request.FullName.Trim(),
                        Email = email,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                        Role = "Professor"
                    };
                    dbContext.Professors.Add(professor);
                    dbContext.SaveChanges();

                    return Ok(new { 
                        message = "Professor registered successfully.", 
                        id = professor.Id,
                        role = "Professor"
                    });
                }
                else // Student
                {
                    // Get the first professor or create a default one
                    var firstProfessor = dbContext.Professors.FirstOrDefault();
                    if (firstProfessor == null)
                    {
                        // Create a default professor first
                        var defaultProfessor = new Professor
                        {
                            FullName = "Default Professor",
                            Email = "default@professor.com",
                            PasswordHash = BCrypt.Net.BCrypt.HashPassword("defaultpass"),
                            Role = "Professor"
                        };
                        dbContext.Professors.Add(defaultProfessor);
                        dbContext.SaveChanges();
                        firstProfessor = defaultProfessor;
                    }

                    var student = new Student
                    {
                        FullName = request.FullName.Trim(),
                        Email = email,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                        Role = "Student",
                        ProfessorId = firstProfessor.Id
                    };
                    dbContext.Students.Add(student);
                    dbContext.SaveChanges();

                    return Ok(new { 
                        message = "Student registered successfully.", 
                        id = student.Id,
                        role = "Student",
                        professorId = student.ProfessorId
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // POST: api/Auth/Login
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                if (string.IsNullOrWhiteSpace(request?.Email) || string.IsNullOrWhiteSpace(request?.Password))
                    return BadRequest("Email and Password are required.");

                var email = request.Email.Trim().ToLower();

                // Check in Professor table first
                var professor = dbContext.Professors.FirstOrDefault(p => p.Email == email);
                if (professor != null && BCrypt.Net.BCrypt.Verify(request.Password, professor.PasswordHash))
                {
                    var token = GenerateJwtToken(professor.Id.ToString(), professor.Email, professor.Role);
                    return Ok(new
                    {
                        token = token,
                        user = new
                        {
                            id = professor.Id,
                            fullName = professor.FullName,
                            email = professor.Email,
                            role = professor.Role
                        }
                    });
                }

                // Check in Student table
                var student = dbContext.Students.FirstOrDefault(s => s.Email == email);
                if (student != null && BCrypt.Net.BCrypt.Verify(request.Password, student.PasswordHash))
                {
                    var token = GenerateJwtToken(student.Id.ToString(), student.Email, student.Role);
                    return Ok(new
                    {
                        token = token,
                        user = new
                        {
                            id = student.Id,
                            fullName = student.FullName,
                            email = student.Email,
                            role = student.Role,
                            professorId = student.ProfessorId
                        }
                    });
                }

                return Unauthorized("Invalid credentials.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        private string GenerateJwtToken(string userId, string email, string role)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Role, role)
            };

            var jwtKey = config["Jwt:Key"];
            if (string.IsNullOrEmpty(jwtKey) || Encoding.UTF8.GetBytes(jwtKey).Length < 32)
                throw new InvalidOperationException("JWT configuration error: Key must be at least 32 characters long.");

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: config["Jwt:Issuer"],
                audience: config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(1),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}

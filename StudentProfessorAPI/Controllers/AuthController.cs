using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StudentProfessorAPI.Data;
using StudentProfessorAPI.Models;
using StudentProfessorAPI.Models.Domain;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace StudentProfessorAPI.Controllers // Logical grouping of related controller classes
{
    // URL: /api/Auth
    // Handles user registration and login
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase // Base class for API controllers
    {
        private readonly AppDbContext dbContext; // Injected EF Core context to talk to the database
        private readonly IConfiguration config; // Injected config for JWT settings

        // Constructor injection
        public AuthController(AppDbContext dbContext, IConfiguration config)
        {
            this.dbContext = dbContext;  // store dependencies for use in actions
            this.config = config;
        }

        // POST: api/Auth/Register
        [HttpPost("register")] // Matches POST /api/Auth/register
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try        // Catch unexpected errors and return 500
            {
                // Check if the model state is valid
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState); // Return 400 with validation errors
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

                var email = request.Email.Trim().ToLower(); // Normalize email for uniqueness.

                // Check if user already exists in either table
                var professorExists = await dbContext.Professors.AnyAsync(p => p.Email == email);
                var studentExists = await dbContext.Students.AnyAsync(s => s.Email == email);

                if (professorExists || studentExists)
                    return BadRequest("User already exists.");

                if (request.Role == "Professor") // Branch based on role
                {
                    var professor = new Professor
                    {
                        FullName = request.FullName.Trim(),
                        Email = email,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                        Role = "Professor"
                    };
                    dbContext.Professors.Add(professor);
                    await dbContext.SaveChangesAsync();

                    return Ok(new
                    {    // 200 response with newly created id/role
                        message = "Professor registered successfully.",
                        id = professor.Id,
                        role = "Professor"
                    });
                }
                else // Student
                {
                    // Get the first professor or create a default one
                    var firstProfessor = await dbContext.Professors.FirstOrDefaultAsync();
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
                        await dbContext.SaveChangesAsync();
                        firstProfessor = defaultProfessor;
                    }

                    var student = new Student
                    {
                        FullName = request.FullName.Trim(),
                        Email = email,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                        Role = "Student",
                        ProfessorId = firstProfessor.Id // Assign a professor
                    };
                    dbContext.Students.Add(student);
                    await dbContext.SaveChangesAsync();

                    return Ok(new
                    {  // respond with id/role and assigned professor
                        message = "Student registered successfully.",
                        id = student.Id,
                        role = "Student",
                        professorId = student.ProfessorId
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error : {ex.Message}");
            }
        }

        // POST: api/Auth/Login
        [HttpPost("login")] // Matches POST /api/Auth/login
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                if (string.IsNullOrWhiteSpace(request?.Email) || string.IsNullOrWhiteSpace(request?.Password))
                    return BadRequest("Email and Password are required.");

                var email = request.Email.Trim().ToLower();

                // Hardcoded Admin Check
                if (email == "admin@admin.com" && request.Password == "admin123")
                {
                    var token = GenerateJwtToken("0", "admin@admin.com", "Admin");
                    return Ok(new
                    {
                        token = token,
                        user = new
                        {
                            id = 0,
                            fullName = "System Administrator",
                            email = "admin@admin.com",
                            role = "Admin"
                        }
                    });
                }

                // Check in Professor table
                var professor = await dbContext.Professors.FirstOrDefaultAsync(p => p.Email == email);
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
                var student = await dbContext.Students.FirstOrDefaultAsync(s => s.Email == email);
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

                return Unauthorized("Invalid Credentials."); // 401 when email/pass wrong
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error : {ex.Message}");
            }
        }

        private string GenerateJwtToken(string userId, string email, string role) // Helper to create JWT
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Role, role)
            };

            var jwtKey = config["Jwt:Key"]; // Read secret key from configuration
            if (string.IsNullOrEmpty(jwtKey) || Encoding.UTF8.GetBytes(jwtKey).Length < 32)
                throw new InvalidOperationException("JWT configuration error : Key must be at least 32 characters long.");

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

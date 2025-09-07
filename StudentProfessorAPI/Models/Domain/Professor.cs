namespace StudentProfessorAPI.Models.Domain
{
    public class Professor
    {
        public int Id { get; set; }   // PK
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "Professor";

        public ICollection<Student> Students { get; set; } = new List<Student>();
    }
}

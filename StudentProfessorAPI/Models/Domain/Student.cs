namespace StudentProfessorAPI.Models.Domain
{
    public class Student
    {
        public int Id { get; set; }   // PK
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "Student";

        // 🔗 Link to Professor
        public int ProfessorId { get; set; }
        public Professor Professor { get; set; }
    }
}

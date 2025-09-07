# Student Professor Management System - Frontend

A React.js frontend application for managing students and professors with authentication and role-based access control.

## Features

- **Authentication**: Login and Registration for Students and Professors
- **Role-based Dashboard**: Different views for Students and Professors
- **Professor Features**:
  - View assigned students
  - Add new students
  - Transfer students to other professors
  - Delete students
  - View all students in the system
- **Student Features**:
  - View assigned professor
  - View classmates under the same professor
  - View personal information

## Technology Stack

- React.js (without TypeScript)
- React Router DOM for navigation
- Axios for API calls
- SCSS for styling
- Context API for state management

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- ASP.NET Core backend API running on `https://localhost:7173`

### Installation

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The application will open in your browser at `http://localhost:3000`.

### API Configuration

The frontend is configured to communicate with the backend API at `https://localhost:7173`. If your backend is running on a different port, update the `API_BASE_URL` in `src/services/api.js`.

## Project Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   └── Auth.scss
│   ├── Dashboard/
│   │   ├── Dashboard.js
│   │   ├── ProfessorDashboard.js
│   │   ├── StudentDashboard.js
│   │   └── Dashboard.scss
│   ├── Modals/
│   │   ├── CreateStudentModal.js
│   │   └── TransferStudentModal.js
│   ├── Header.js
│   ├── Header.scss
│   └── ProtectedRoute.js
├── context/
│   └── AuthContext.js
├── services/
│   └── api.js
├── styles/
│   ├── index.scss
│   └── App.scss
├── App.js
└── index.js
```

## Authentication Flow

1. Users can register as either Student or Professor
2. Upon successful registration, users are redirected to login
3. Login returns a JWT token and user information
4. Token is stored in localStorage and used for API authentication
5. Protected routes redirect unauthenticated users to login

## API Endpoints Used

### Authentication

- `POST /api/Auth/register` - User registration
- `POST /api/Auth/login` - User login

### Professors

- `GET /api/Professor` - Get all professors
- `GET /api/Professor/{id}/students` - Get professor's students
- `POST /api/Professor` - Create new professor
- `DELETE /api/Professor/{id}` - Delete professor

### Students

- `GET /api/Student` - Get all students
- `POST /api/Student` - Create new student
- `DELETE /api/Student/{id}` - Delete student
- `PUT /api/Student/transfer` - Transfer student to another professor

## Styling

The application uses SCSS with a component-based styling approach. Key features:

- Responsive design that works on desktop and mobile
- Modern color scheme with primary blue (#007bff)
- Card-based layouts for better organization
- Hover effects and smooth transitions
- Form validation styling
- Modal dialogs for create/edit operations

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App (one-way operation)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

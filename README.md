# Exam Management System

A full-stack Exam Management System built with the PERN stack (PostgreSQL, Express.js, React.js, Node.js) and Docker.

## Features

- **User Authentication** (Admin, Teacher, Student roles)
- **Exam Management**
- **Student Management**
- **Teacher Management**
- **Class Management**
- **Report Generation**
- **Responsive Design**

## Prerequisites

- Docker and Docker Compose
- Node.js (v14+)
- npm or yarn

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd mistred-ai-ems
```

### 2. Set up environment variables

Create a `.env` file in the root directory with the following variables:

```env
# Backend
PORT=5000
NODE_ENV=development

# Database
DB_HOST=db
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=exam_management

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
```

### 3. Start the application

```bash
docker-compose up --build
```

This will start:
- PostgreSQL database on port 5432
- Backend API on port 5000
- Frontend on port 3000

### 4. Access the application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Database: localhost:5432

## Development

### Backend Development

```bash
cd backend
npm install
npm run dev
```

### Frontend Development

```bash
cd frontend
npm install
npm start
```

## Project Structure

```
mistred-ai-ems/
├── backend/               # Backend API (Node.js + Express)
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── controllers/  # Route controllers
│   │   ├── middleware/   # Custom middleware
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── utils/        # Utility functions
│   │   └── index.js      # Entry point
│   └── package.json
│
├── frontend/              # Frontend (React)
│   ├── public/           # Static files
│   └── src/
│       ├── components/   # Reusable components
│       ├── pages/        # Page components
│       ├── services/     # API services
│       └── App.js        # Main component
│
├── db/                   # Database migrations and seeds
├── docker-compose.yml    # Docker Compose configuration
└── README.md
```

## API Documentation

API documentation is available at `/api-docs` when the backend is running in development mode.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

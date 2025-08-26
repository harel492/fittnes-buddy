# Fitness Buddy - Backend Server

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Installation

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install
```

### 2. Environment Setup

Create a `.env` file in the `server` directory:

```bash
# Copy the example file
cp .env.example .env

# Or create manually
touch .env
```

Add the following environment variables to `.env`:

```env
# Server Configuration
NODE_ENV=development
PORT=8000

# MongoDB Connection
MONGODB_URI=mongodb+srv://almayo:7Io7qZCy4UCs4jpj@cluster0.26zhx4l.mongodb.net/fitness-buddy

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=15m

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# File Upload (optional)
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

# Rate Limiting (disabled for development)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### 3. Start the Server

```bash
# Development mode
npm start

# Or with nodemon (if installed globally)
npm run dev
```

The server will start on: `http://localhost:8000`

### 4. Verify Installation

Check if server is running:

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{
  "status": "OK",
  "timestamp": "2025-01-20T...",
  "uptime": 123.45,
  "environment": "development"
}
```

### 5. API Documentation

Once running, access Swagger docs at:
`http://localhost:8000/api-docs`

### 6. Seed Database (Optional)

```bash
# Create admin user and sample data
npm run seed
```

### 7. Test Admin Login

Use these credentials to test admin functionality:

- **Email:** `admin@fitnessbuddy.com`
- **Password:** `Admin2024!!`

## 📁 Project Structure

```
server/
├── src/
│   ├── middleware/     # Auth, error handling, etc.
│   ├── routes/         # API endpoints
│   ├── scripts/        # Database seeding
│   └── server.js       # Main server file
├── models/             # MongoDB schemas
├── .env               # Environment variables
├── package.json       # Dependencies
└── README.md          # This file
```

## 🔧 Available Scripts

```bash
npm start          # Start server
npm run dev        # Start with nodemon
npm run seed       # Seed database
npm test           # Run tests
```

## 🌐 API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/logout` - Logout

### Users

- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update profile
- `GET /api/v1/users` - Get all users (admin only)

### Goals

- `GET /api/v1/goals` - Get user goals
- `POST /api/v1/goals` - Create goal
- `PATCH /api/v1/goals/:id/progress` - Update progress

### Progress

- `GET /api/v1/progress` - Get progress entries
- `POST /api/v1/progress` - Create progress entry
- `DELETE /api/v1/progress/:id` - Delete entry

### Workouts

- `GET /api/v1/workouts` - Get workouts
- `POST /api/v1/workouts` - Create workout
- `PATCH /api/v1/workouts/:id/complete` - Complete workout

### Achievements

- `GET /api/v1/achievements` - Get achievements
- `POST /api/v1/achievements` - Create achievement
- `PATCH /api/v1/achievements/:id/earn` - Unlock achievement

### Settings

- `GET /api/v1/settings` - Get user settings
- `PUT /api/v1/settings` - Update settings

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Or use different port
PORT=3000 npm start
```

### MongoDB Connection Issues

1. Check MONGODB_URI in `.env`
2. Verify network access to MongoDB Atlas
3. Check IP whitelist in MongoDB Atlas

### CORS Issues

1. Verify FRONTEND_URL in `.env` matches your frontend port
2. Restart server after changing `.env`

### Authentication Issues

1. Check JWT_SECRET is set in `.env`
2. Verify frontend sends Authorization header
3. Check token expiration

## 📊 Database Models

### User

- Profile information
- Authentication credentials
- Preferences and settings

### Goal

- User fitness goals
- Progress tracking
- Status management

### Progress

- Progress entries (weight, measurements, etc.)
- Date tracking
- Notes and observations

### Workout

- Workout sessions
- Exercise details
- Completion status

### Achievement

- User achievements
- Progress tracking
- Unlock conditions

## 🔒 Security Features

- JWT authentication
- Password hashing with bcrypt
- Input validation
- Rate limiting (disabled in development)
- CORS protection
- Helmet security headers

## 🚀 Production Deployment

1. Set NODE_ENV=production
2. Configure production MongoDB URI
3. Set strong JWT_SECRET
4. Enable rate limiting
5. Configure proper CORS origins
6. Set up SSL/HTTPS
7. Configure process manager (PM2)

## 📞 Support

For issues or questions:

1. Check the troubleshooting section
2. Verify all environment variables
3. Check server logs for errors
4. Ensure MongoDB connection is working

---

**Happy coding! 🎉**

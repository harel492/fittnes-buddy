# Fitness Buddy - Frontend Application

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on port 8000

### 1. Installation

```bash
# Navigate to project root
cd fitness-buddy

# Install dependencies
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory (optional):

```bash
# Create environment file
touch .env
```

Add frontend configuration (if needed):

```env
# API Configuration
VITE_API_URL=http://localhost:8000/api/v1

# App Configuration
VITE_APP_NAME=Fitness Buddy
VITE_APP_VERSION=1.0.0
```

**Note:** The app uses default API URL `http://localhost:8000/api/v1` if no environment variable is set.

### 3. Start Development Server

```bash
# Start frontend development server
npm run dev
```

The application will start on: `http://localhost:5173`

### 4. Verify Installation

1. Open browser and navigate to `http://localhost:5173`
2. You should see the Fitness Buddy homepage
3. Try logging in with demo credentials (see below)

## 👥 Demo Users

### Regular User

- **Email:** `john.doe@example.com`
- **Password:** `Password123!`

### Admin User

- **Email:** `admin@fitnessbuddy.com`
- **Password:** `Admin2024!!`

## 📁 Project Structure

```
fitness-buddy/
├── public/
│   └── images/          # Static assets
├── src/
│   ├── components/      # Reusable components
│   │   └── layout/      # Header, navigation
│   ├── context/         # React Context (Auth)
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Application pages
│   │   ├── About/       # About page
│   │   ├── Admin/       # Admin dashboard
│   │   ├── Auth/        # Login/Register
│   │   ├── ControlPannel/ # Dashboard
│   │   ├── Goals/       # Goals management
│   │   ├── Profile/     # User profile
│   │   └── Progress/    # Progress tracking
│   ├── services/        # API client
│   ├── App.jsx          # Main app component
│   └── main.jsx         # App entry point
├── .env                 # Environment variables
├── package.json         # Dependencies
└── README.md            # This file
```

## 🔧 Available Scripts

```bash
npm run dev            # Start development server
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # Run ESLint
npm run format         # Format code with Prettier
```

## 🎯 Features

### Authentication

- User registration and login
- JWT token management
- Auto token refresh
- Protected routes
- Role-based access (User/Admin)

### Dashboard (Control Panel)

- Today's statistics
- Recent activity
- Quick workout start
- Navigation to other sections

### Goals Management

- Create fitness goals
- Track progress
- Update goal status
- Goal completion tracking

### Progress Tracking

- Log weight, measurements
- View progress history
- Track trends over time
- Delete entries

### Profile Management

- Update personal information
- Privacy settings
- Preferences

### Admin Features

- View all users
- User statistics
- Admin-only navigation

## 🌐 API Integration

The frontend communicates with the backend via REST API:

### Authentication Flow

1. User logs in → Gets JWT token
2. Token stored in localStorage
3. Token sent with every API request
4. Auto-refresh on token expiration

### API Client

Located in `src/services/apiClient.js`:

- Axios-based HTTP client
- Automatic token inclusion
- Error handling
- Response interceptors

## 🎨 Styling

- **CSS Modules** for component styling
- **Custom CSS** for layouts and themes
- **FontAwesome** icons
- **Responsive design** for mobile/desktop

## 🔧 Configuration

### API URL

The app connects to backend at `http://localhost:8000` by default.

To change API URL:

1. Create `.env` file
2. Set `VITE_API_URL=http://your-backend-url/api/v1`
3. Restart development server

### Build Configuration

Vite configuration in `vite.config.js`:

- React plugin
- Development server settings
- Build optimizations

## 🐛 Troubleshooting

### Backend Connection Issues

```bash
# Check if backend is running
curl http://localhost:8000/health

# Expected response:
{"status":"OK","timestamp":"..."}
```

### CORS Issues

1. Ensure backend FRONTEND_URL matches `http://localhost:5173`
2. Restart backend server
3. Clear browser cache

### Login Issues

1. Verify demo user credentials
2. Check Network tab in browser dev tools
3. Ensure backend authentication is working

### Build Issues

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf .vite
npm run dev
```

### Module Not Found

```bash
# Reinstall dependencies
npm install

# Check for missing dependencies
npm audit
```

## 📱 Pages Overview

### `/` - Home Page

- Landing page with app introduction
- Navigation to login/register

### `/login` - Login Page

- User authentication
- Demo user buttons
- Link to registration

### `/register` - Registration Page

- User account creation
- Form validation
- Password requirements

### `/control-panel` - Dashboard

- Overview of user activity
- Quick actions
- Statistics

### `/goals` - Goals Management

- Create and manage fitness goals
- Progress tracking
- Goal completion

### `/progress` - Progress Tracking

- Log measurements and progress
- View history
- Track trends

### `/profile` - User Profile

- Personal information
- Privacy settings
- Preferences

### `/admin` - Admin Dashboard (Admin Only)

- User management
- System statistics
- Admin tools

## 🔒 Security Features

- **Protected Routes** - Authentication required
- **Role-based Access** - Admin-only sections
- **Token Management** - Secure JWT handling
- **Input Validation** - Form validation
- **HTTPS Ready** - Secure communication

## 🚀 Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Deploy dist folder to your hosting provider
```

### Deployment Checklist

1. Set production API URL in `.env`
2. Build the application
3. Deploy `dist` folder
4. Configure web server (nginx/apache)
5. Set up SSL certificate
6. Configure domain name

## 📊 Performance

- **Lazy Loading** - Route-based code splitting
- **Optimized Assets** - Vite build optimization
- **Minimal Bundle** - Tree shaking enabled
- **Fast Refresh** - Hot module replacement

## 🎯 Development Tips

### Hot Reload

Changes to code automatically reload the browser during development.

### Debug Mode

1. Open browser dev tools (F12)
2. Check Console for errors
3. Use Network tab for API debugging
4. React Developer Tools extension recommended

### Code Quality

```bash
# Run linting
npm run lint

# Fix linting issues
npm run lint -- --fix

# Format code
npm run format
```

## 📞 Support

### Common Issues

1. **App won't start** - Check Node.js version, run `npm install`
2. **API errors** - Verify backend is running on port 8000
3. **Login fails** - Check demo credentials, verify backend auth
4. **Page not found** - Check routing configuration

### Getting Help

1. Check browser console for errors
2. Verify backend is running and accessible
3. Check Network tab for API call failures
4. Ensure all dependencies are installed

---

**Happy coding! 🎉**

### Next Steps

1. Start the backend server (see `server/README.md`)
2. Start the frontend with `npm run dev`
3. Open `http://localhost:5173` in your browser
4. Login with demo credentials
5. Explore the application features!

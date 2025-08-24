# Lab Inventory Management System (LIMS)

A comprehensive web-based Laboratory Inventory Management System built with React.js frontend and Node.js backend, designed to manage IT assets, users, departments, and track warranties/AMCs.

## 🚀 Features

### Core Modules
- **User Management**: Complete CRUD operations for lab personnel with role-based access control
- **Division & Project Management**: Hierarchical organization structure management
- **Asset/Resource Management**: Comprehensive IT asset tracking and management
- **Asset Assignment**: Track asset assignments, transfers, and returns
- **AMC & Warranty Tracking**: Monitor service contracts and warranty expiration
- **Trainee Allocation**: Manage trainee assignments and mentorship
- **Dashboard & Reporting**: Real-time statistics and insights
- **Authentication & Role-Based Access**: Secure JWT-based authentication system

### Technical Features
- **Responsive Design**: Modern UI built with Tailwind CSS
- **Real-time Updates**: Live data synchronization
- **Search & Filter**: Advanced search capabilities across all modules
- **Export Functionality**: Data export capabilities
- **Audit Trail**: Complete tracking of all operations

## 🛠️ Technology Stack

### Frontend
- **React.js 18**: Modern React with hooks and functional components
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **React Router**: Client-side routing
- **Axios**: HTTP client for API communication
- **React Hot Toast**: User-friendly notifications
- **Lucide React**: Beautiful and consistent icons

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js**: Fast, unopinionated web framework
- **MongoDB**: NoSQL database for flexible data storage
- **Mongoose**: MongoDB object modeling for Node.js
- **JWT**: JSON Web Tokens for secure authentication
- **bcryptjs**: Password hashing and security
- **Helmet**: Security headers middleware
- **CORS**: Cross-origin resource sharing
- **Morgan**: HTTP request logger
- **express-rate-limit**: Rate limiting for API protection

## 📁 Project Structure

```
LIMS/
├── backend/                 # Backend server
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── scripts/            # Utility scripts
│   └── server.js           # Main server file
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   └── index.js        # App entry point
│   └── public/             # Static assets
├── package.json            # Root package configuration
└── README.md               # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account or local MongoDB instance
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vasuyadav6905-hash/LIMSDRDO.git
   cd LIMS
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   - Create `.env` file in backend directory
   - Add your MongoDB connection string:
     ```
     MONGODB_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret_key
     ```

4. **Create Admin User**
   ```bash
   cd backend
   npm run create-admin
   ```

5. **Run the application**
   ```bash
   # Run both frontend and backend
   npm run dev
   
   # Or run separately
   npm run server    # Backend only
   npm run client    # Frontend only
   ```

### Default Admin Credentials
- **Email**: admin@lims.com
- **Password**: password123

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user

### Assets
- `GET /api/assets` - Get all assets
- `POST /api/assets` - Create new asset
- `GET /api/assets/:id` - Get asset by ID
- `PUT /api/assets/:id` - Update asset
- `DELETE /api/assets/:id` - Soft delete asset
- `GET /api/assets/stats/overview` - Get asset statistics

### Divisions
- `GET /api/divisions` - Get all divisions
- `POST /api/divisions` - Create new division
- `GET /api/divisions/:id` - Get division by ID
- `PUT /api/divisions/:id` - Update division
- `DELETE /api/divisions/:id` - Delete division

### Assignments
- `GET /api/assignments` - Get all assignments
- `POST /api/assignments` - Create new assignment
- `GET /api/assignments/:id` - Get assignment by ID
- `PUT /api/assignments/:id/return` - Return asset
- `PUT /api/assignments/:id/transfer` - Transfer assignment

### AMC
- `GET /api/amc` - Get all AMC tickets
- `POST /api/amc` - Create new AMC ticket
- `PUT /api/amc/:id/status` - Update AMC ticket status

## 🔐 Role-Based Access Control

- **Admin**: Full access to all features
- **Staff**: Can manage assets, assignments, and basic operations
- **Trainee**: Limited access, can view assigned assets
- **Guest**: Read-only access to public information

## 📊 Database Models

### User Model
- Employee ID, name, email, password
- Role, division, project assignments
- Mentor and supervisor relationships
- Active status and timestamps

### Asset Model
- Asset ID, name, type, brand, model
- Serial number, specifications
- Purchase date, warranty, AMC details
- Current status and assignment

### Division Model
- Hierarchical structure support
- Division head and members
- Project and department information

### Assignment Model
- Asset and user relationships
- Assignment and return dates
- Transfer history and status

### AMC Model
- Service ticket management
- Priority and status tracking
- Scheduled maintenance dates

## 🎨 UI Components

- **Responsive Layout**: Sidebar navigation with top bar
- **Data Tables**: Sortable and searchable data display
- **Modal Forms**: Clean and intuitive input forms
- **Status Badges**: Visual status indicators
- **Loading States**: Smooth loading animations
- **Toast Notifications**: User feedback system

## 🔧 Development

### Available Scripts
- `npm run dev` - Start both frontend and backend
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run build` - Build frontend for production
- `npm run install-all` - Install all dependencies

### Code Style
- ESLint configuration for code quality
- Prettier for consistent formatting
- Component-based architecture
- Modern React patterns and hooks

## 🚀 Deployment

### Frontend
- Build the React app: `npm run build`
- Deploy the `build` folder to your hosting service

### Backend
- Set environment variables
- Use PM2 or similar process manager
- Deploy to cloud platforms (Heroku, AWS, etc.)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Vasu Yadav** - [GitHub Profile](https://github.com/vasuyadav6905-hash)

## 🙏 Acknowledgments

- React.js community for the amazing framework
- Tailwind CSS team for the utility-first CSS approach
- MongoDB team for the flexible database solution
- All contributors and supporters

---

**Note**: This is a production-ready LIMS system with comprehensive features for laboratory inventory management. Make sure to configure your environment variables and database connections before deployment.

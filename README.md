# 🏠 Homeschool Management Platform

A comprehensive Next.js application for managing homeschool education with Tennessee compliance tracking.

## ✨ Features

- **Student Management** - Track multiple students and their profiles
- **Lesson Planning** - Create and manage daily lessons
- **Attendance Tracking** - Record daily hours with interactive sliders
- **Progress Monitoring** - Track academic progress by subject
- **Portfolio Management** - Upload and organize student work samples
- **Schedule Management** - Weekly schedule planning and organization
- **Tennessee Compliance** - Automated compliance reporting and tracking
- **Authentication** - Secure user accounts with NextAuth.js
- **File Uploads** - Support for documents, images, and work samples

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (or SQLite for development)
- npm or yarn package manager

### Installation

1. **Clone and Install**
```bash
cd C:\Users\tonyt\homeschool-platform
npm install
```

2. **Environment Setup**
```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local with your database and auth settings
# For PostgreSQL (recommended):
V2_DATABASE_URL="postgresql://user:password@localhost:5432/homeschool"
V2_DATABASE_URL_UNPOOLED="postgresql://user:password@localhost:5432/homeschool"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32
```

3. **Database Setup**
```bash
# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed with demo data
npm run db:seed
```
### Lessons
- `GET /api/lessons` - List lessons (with optional filters)
- `POST /api/lessons` - Create new lesson
- `PUT /api/lessons` - Update lesson
- `DELETE /api/lessons` - Delete lesson

### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Record/update attendance
- `PUT /api/attendance` - Update attendance record

### Progress
- `GET /api/progress` - Get progress records
- `POST /api/progress` - Create/update progress
- `PUT /api/progress` - Update progress

### Reports
- `GET /api/reports/compliance` - Tennessee compliance report

### File Upload
- `POST /api/upload` - Upload files to portfolio

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment Variables for Production
```bash
V2_DATABASE_URL="your-neon-postgres-pooled-url"
V2_DATABASE_URL_UNPOOLED="your-neon-postgres-direct-url"
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-production-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**Note**: The Vercel Neon integration automatically sets these variables.

## 🧪 Testing

```bash
# Run tests
npm test

# Run E2E tests
npm run test:e2e
```

## 📝 Development Notes

- Uses TypeScript for type safety
- Prisma ORM for database operations
- Zod for runtime validation
- Tailwind CSS for styling
- NextAuth.js for authentication
- Sharp for image processing
- Multer for file uploads

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

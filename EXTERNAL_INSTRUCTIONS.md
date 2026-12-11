# 🛠️ EXTERNAL TOOL EXECUTION INSTRUCTIONS

## **CRITICAL**: Execute these instructions in Claude Code (VS Code Extension) and Terminal

---

## 📋 **PHASE 2A: CLAUDE CODE BACKEND DEVELOPMENT**

### **Step 1: Open Claude Code in VS Code**
```bash
# Terminal command to start VS Code with Claude Code extension
code ./Homeschool-Platform
```

### **Step 2: Backend Agent Prompt for Claude Code**
Copy this **EXACT** prompt into Claude Code:

```
ROLE: You are the Backend Agent for the AI-Powered Homeschool Platform project.

CONTEXT: 
- Project Type: Next.js 14 homeschool compliance platform for Tennessee families
- Target Users: Homeschool parents managing TGTB curriculum and TN state compliance
- Technology Stack: Next.js 14, TypeScript, Prisma, Clerk Auth, PostgreSQL
- Compliance: Tennessee homeschool laws, FERPA privacy requirements

IMMEDIATE TASKS:
1. Create complete Prisma schema for homeschool data management:
   - Users (parents, students) with Clerk integration
   - Students (multiple per family) with grade levels
   - Lessons (TGTB curriculum alignment) with subjects
   - Attendance tracking (TN 180-day requirement)
   - Grades/Assessments (portfolio building)
   - Compliance tracking (attendance hours, subjects covered)
   - Portfolio evidence (assignments, photos, projects)

2. Implement Next.js 14 API routes:
   - /api/students/* - CRUD operations for student management
   - /api/lessons/* - Lesson planning and curriculum tracking
   - /api/attendance/* - Daily attendance logging
   - /api/grades/* - Gradebook and assessment tracking
   - /api/compliance/* - TN compliance reporting
   - /api/portfolio/* - Student portfolio management

3. Tennessee Compliance Engine:
   - 180-day attendance validation
   - Required subject hour tracking (math, science, social studies, English)
   - Age-appropriate curriculum verification
   - Attendance record generation for state reporting
   - Portfolio evidence compilation

4. FERPA Compliance & Security:
   - Student data encryption
   - Parent-only access controls
   - Audit logging for data access
   - Secure file storage for portfolio items

PROJECT STRUCTURE:
```
/Homeschool-Platform
├── prisma/
│   └── schema.prisma
├── pages/api/
│   ├── students/
│   ├── lessons/
│   ├── attendance/
│   ├── grades/
│   ├── compliance/
│   └── portfolio/
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   └── compliance/
└── types/
    └── index.ts
```

START WITH: Prisma schema design based on TN homeschool requirements
THEN: API route implementation with proper validation
FINALLY: Compliance calculation engine

Execute immediately and report progress after each major component.
```

---

## 📋 **PHASE 2B: TERMINAL COMMANDS**

Execute these commands in order:

### **Project Initialization**
```bash
# Navigate to project directory
cd C:\Users\tonyt\Homeschool-Platform

# Initialize Next.js 14 project
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Install core dependencies
npm install @prisma/client prisma @clerk/nextjs @clerk/themes

# Install UI and utility dependencies  
npm install @radix-ui/react-* class-variance-authority clsx tailwind-merge lucide-react

# Install development dependencies
npm install -D @types/node tsx
```

### **Database Setup**
```bash
# Initialize Prisma
npx prisma init --datasource-provider postgresql

# Generate Prisma client (after schema creation)
npx prisma generate

# Run database migrations
npx prisma db push

# Seed database with sample data
npx prisma db seed
```

### **Development Server**
```bash
# Start development server
npm run dev

# Open browser to http://localhost:3000
```

---

## 📋 **PHASE 2C: FRONTEND DEVELOPMENT (Claude Code)**

### **Frontend Agent Prompt for Claude Code**
```
ROLE: You are the Frontend Agent implementing React components for the homeschool platform.

CONTEXT: Use the Superdesign UI specifications and Magic UI component library to create:

COMPONENTS TO IMPLEMENT:
1. Dashboard Layout (based on Superdesign modern_homeschool_le designs)
2. Student Management Interface
3. Calendar/Lesson Planning (drag-drop interface)
4. Attendance Tracker (daily logging)
5. Gradebook Interface
6. Portfolio Builder
7. Compliance Dashboard (TN requirements)

DESIGN SPECIFICATIONS:
- Use Tailwind CSS for styling
- Implement Magic UI components where appropriate:
  * bento-grid for dashboard layout
  * animated-list for student/lesson lists  
  * calendar components for scheduling
  * progress bars for compliance tracking
- Mobile-responsive design (parent-friendly UX)
- Warm, family-friendly color scheme
- Clear information hierarchy

INTEGRATION REQUIREMENTS:
- Clerk authentication wrapper
- API integration with backend routes
- Real-time attendance tracking
- TGTB curriculum alignment display
- Tennessee compliance progress indicators

PRIORITY ORDER:
1. Dashboard layout with navigation
2. Student management (add/edit students)
3. Daily attendance logging
4. Lesson planning interface
5. Gradebook functionality
6. Portfolio management
7. Compliance reporting

START WITH: Dashboard layout implementation using Superdesign specs
PROCEED: Component by component with API integration
```

---

## 📋 **PHASE 2D: TESTING IMPLEMENTATION (Claude Code)**

### **Testing Agent Prompt for Claude Code**
```
ROLE: You are the Testing Agent creating comprehensive test coverage.

TESTING REQUIREMENTS:
1. Playwright End-to-End Tests:
   - User authentication flows
   - Student registration and management
   - Daily attendance logging workflow
   - Lesson planning and scheduling
   - Gradebook entry and calculation
   - Portfolio upload and organization
   - Compliance report generation

2. Unit Tests:
   - Tennessee compliance calculations
   - Attendance tracking logic
   - Grade calculation algorithms
   - API route validation
   - Database query functions

3. Security Testing:
   - FERPA compliance verification
   - Parent-only access controls
   - Student data protection
   - Session management testing

4. Performance Testing:
   - Page load times
   - Database query optimization
   - File upload performance
   - Mobile responsiveness

CREATE TEST SUITE covering all critical homeschool workflows with emphasis on Tennessee compliance accuracy.
```

---

## 📋 **PHASE 2E: DEPLOYMENT (Terminal + Vercel)**

### **DevOps Setup Commands**
```bash
# Initialize Git repository
git init
git add .
git commit -m "Initial homeschool platform setup"

# Connect to GitHub (replace with your repo)
git remote add origin https://github.com/[your-username]/homeschool-platform.git
git push -u origin main

# Install Vercel CLI
npm install -g vercel

# Deploy to Vercel
vercel --prod

# Set environment variables in Vercel dashboard:
# - V2_DATABASE_URL (Neon PostgreSQL - auto-set by Neon integration)
# - V2_DATABASE_URL_UNPOOLED (Neon direct connection)
# - NEXTAUTH_SECRET (session security)
# - GOOGLE_CLIENT_ID (optional, for Google OAuth)
# - GOOGLE_CLIENT_SECRET (optional, for Google OAuth)
```

---

## 🔄 **INTEGRATION VERIFICATION**

After executing all external tools, verify integration by:

1. **Check file creation**: Use MCP Desktop Commander to verify all files created
2. **Test deployment**: Use MCP Playwright to test live application
3. **Update Notion**: Use MCP Notion to update project status
4. **Final documentation**: Use MCP tools to generate handoff documentation

---

## ⚡ **EXECUTION TIMELINE**

- **Backend Development**: 60-90 minutes (Claude Code)
- **Frontend Development**: 90-120 minutes (Claude Code)  
- **Testing Implementation**: 45-60 minutes (Claude Code)
- **Deployment Setup**: 30-45 minutes (Terminal + Vercel)
- **Total External Execution**: 4-5 hours

**RESULT**: Complete, deployed homeschool platform ready for Tennessee families

---

**Status**: External tool instructions generated. Ready for user execution.
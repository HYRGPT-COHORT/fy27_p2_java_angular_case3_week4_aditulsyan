# Issue Tracking System

## 1. Project Title

Issue Tracking System

## 2. Candidate Information

- Name: Aditya Tulsyan
- Email: aditulsyan@deloitte.com
- Assessment Batch: 2026

## 3. Project Overview

This project is an Angular web application for managing software projects and tracking their issues through a single dashboard.

### What the application does

- Supports user registration and login.
- Shows a dashboard for authenticated users.
- Allows users to create and view projects.
- Allows users to create, view, and update project issues.
- Protects the dashboard route with an authentication guard.

### Problem being solved

The application provides a central place for teams to record project work, assign issues, and follow issue progress instead of managing those details across separate tools.

### Key features

- User sign-up and login flows
- Session-based route protection
- Project listing and project creation
- Issue listing, creation, details, and editing
- Issue fields for summary, description, assignee, status, priority, type, sprint, story points, and tags
- REST API integration through Angular services

## 4. Technology Stack

- Frontend: Angular 19, TypeScript, HTML, CSS
- UI framework: Bootstrap 5
- Client-side communication: Angular HttpClient and RxJS
- Backend: REST API expected at `http://localhost:8084`
- Testing: Jasmine and Karma
- Build tool: Angular CLI and npm

## 5. Setup Instructions

### Prerequisites

- Node.js and npm
- A running issue-tracking backend REST API on port `8084`

The frontend services currently use `http://localhost:8084` directly for user, project, and issue requests. Start the backend before using application features that require data.

### Install dependencies

From the project directory, run:

```powershell
npm install
```

### Start the development server

```powershell
npm start
```

Open `http://localhost:4200/` in a browser. The application redirects the root route to the login page. The development server reloads automatically when source files change.

### Build the application

```powershell
npm run build
```

Build artifacts are generated in the `dist/` directory.

### Run unit tests

```powershell
npm test
```

## 6. Application Routes

- `/login` - user login
- `/signup` - user registration
- `/dashboard` - authenticated user dashboard
- `/project` - project view and creation flow
- `/issue` - issue view and creation flow
- `/issue-details/:id` - issue details
- `/issue-edit` - issue editing flow

## 7. Assumptions

- The backend API is available at `http://localhost:8084`.
- The backend provides `/users`, `/projects`, and `/issues` endpoints matching the client service contracts.
- The backend handles persistence and server-side validation.
- Authentication is intended for project and assessment use; the client stores the logged-in user in browser session storage.

## 8. Known Limitations

- The backend URL is currently hard-coded in the Angular services rather than configured through environment files.
- Production-grade authentication, authorization, and session security are outside the current scope.
- Error handling and user-facing API failure messages can be improved.
- End-to-end testing is not configured in the project; the available test script runs Jasmine/Karma unit tests.

## 9. Project Structure

```text
src/app/
	components/   Login, signup, dashboard, project, and issue views
	models/       User, project, and issue models
	services/     API services, user context, and authentication guard
	app.routes.ts Application route definitions
```

## 10. Additional Resources

- [Angular CLI documentation](https://angular.dev/tools/cli)
- [Bootstrap documentation](https://getbootstrap.com/docs/5.3/)

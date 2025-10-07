# Email Verification Frontend

A modern, beautiful React frontend for the email verification system.

## Features

- 🎨 Modern UI with Tailwind CSS
- ⚡ Built with Vite + React + TypeScript
- 🔒 Email verification flow
- 📱 Fully responsive design
- ✨ Smooth animations and transitions
- 🎯 User-friendly interface

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on http://localhost:3000

### Installation

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install
```

### Development

```bash
# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
# Build the application
npm run build

# Preview the production build
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── api/            # API service layer
│   ├── pages/          # Page components
│   ├── App.tsx         # Main app component
│   ├── main.tsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Static assets
├── index.html          # HTML template
└── package.json        # Dependencies and scripts
```

## Pages

1. **Home** - User registration form
2. **Verify Email** - Email verification handler
3. **Check Status** - Check verification status

## Technologies Used

- React 18
- TypeScript
- Vite
- React Router
- Axios
- Tailwind CSS


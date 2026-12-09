# EduDesk - Desktop Learning Application

EduDesk is a secure, premium, internet-connected Windows Desktop Learning Application. Built with Electron.js, React, and a dedicated Node.js + Express backend, it provides a seamless and isolated environment for students to watch educational YouTube videos, track their progress, and securely save their notes.

## 🏗 Architecture Overview

The application follows a strictly decoupled Client-Server architecture:

```mermaid
graph TD
    subgraph "Desktop Client (Electron)"
        A[Main Process - Security & Window Mgmt]
        B[Renderer Process - React UI]
        C[Context Bridge - Preload script]
        A <-->|Secure IPC| C
        B <-->|Secure API| C
    end

    subgraph "Cloud Backend"
        D[Node.js + Express API]
        E[(MongoDB Atlas)]
    end

    B <-->|Axios HTTPS + JWT| D
    D <-->|Mongoose| E
```

### Key Security Implementations
1. **No Node Integration:** The React frontend runs in a completely sandboxed environment.
2. **Context Isolation:** Communication between the frontend and the OS passes strictly through a secure `preload.cjs` bridge.
3. **Restricted Navigation:** The main process intercepts `will-navigate` events, blocking all external URLs *except* `localhost` and `youtube.com/embed/`.
4. **No Popups:** New window creation is explicitly denied via `setWindowOpenHandler`.
5. **Secure Authentication:** Passwords are hashed using `bcryptjs` and session state is managed via JWT.

## 🛠 Technology Stack

- **Frontend:** React.js, Vite, React Router DOM, Zustand (Global State), Lucide React (Icons), Vanilla CSS (Glassmorphism UI).
- **Desktop Wrapper:** Electron.js, Electron-Builder (NSIS Installer).
- **Backend:** Node.js, Express.js, Mongoose, Helmet (Security Headers), CORS.
- **Database:** MongoDB Atlas.

---

## 🚀 Local Development Setup

To run this project locally, you will need to start both the backend server and the Electron client.

### 1. Start the Backend Server
```bash
cd backend
npm install

# Ensure you have your .env configured!
# Create a .env file with:
# PORT=5000
# NODE_ENV=development
# MONGODB_URI=your_mongodb_atlas_connection_string
# JWT_SECRET=your_jwt_secret

# Start the daemon
npm run dev
```

### 2. Start the Desktop Client
In a new terminal window:
```bash
cd desktop
npm install

# Start the Vite dev server and launch the Electron application concurrently
npm run dev
```

---

## 📦 Building for Production

When you are ready to distribute the application, you can easily compile it into a standalone Windows `.exe` installer.

```bash
cd desktop
npm run build
```

This command will:
1. Bundle the React application using Vite.
2. Hand off the optimized assets to `electron-builder`.
3. Generate a Windows Installer (`.exe`) located inside the `desktop/release` folder.

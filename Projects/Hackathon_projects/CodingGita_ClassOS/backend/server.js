const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

const classroomRoutes = require('./routes/classroomRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const adminRoutes = require('./routes/adminRoutes');
const authRoutes = require('./routes/authRoutes');
const livekitRoutes = require('./routes/livekitRoutes');
const session = require('express-session');
const passport = require('passport');

require('./passportSetup'); // Initialize passport strategy

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

// Trust proxy for retrieving correct client IPs
app.set('trust proxy', true);

// Set secure headers with Helmet (Customized to avoid breaking OAuth)
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginOpenerPolicy: false, // Completely disable to fix Google popup issues
  referrerPolicy: { policy: "no-referrer-when-downgrade" }, // Fixes Google SDK origin issues
  contentSecurityPolicy: false, // We're using CORS instead of CSP for an API
}));

// Cookie parser middleware
app.use(cookieParser());

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per `window`
  standardHeaders: true, 
  legacyHeaders: false, 
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes' }
});

const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 auth requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts from this IP, please try again after a minute' }
});

// Allowed frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

// Enable CORS
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    console.error(`[CORS REJECTED] Origin not allowed by CORS policy: ${origin}`);
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

// Body parser
app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'super_secret_classos_key_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Share Socket.IO instance with routing handlers
app.set('io', io);

// Socket.IO Connections
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // When a user joins a permanent classroom
  socket.on('join-room', ({ roomId, user }) => {
    socket.join(roomId);
    
    // Broadcast to others in the room that a user connected
    socket.to(roomId).emit('user-connected', { id: socket.id, user });

    // WebRTC Signaling Events
    socket.on('offer', (payload) => {
      io.to(payload.target).emit('offer', payload);
    });

    socket.on('answer', (payload) => {
      io.to(payload.target).emit('answer', payload);
    });

    socket.on('ice-candidate', (payload) => {
      io.to(payload.target).emit('ice-candidate', payload);
    });

    // Chat Messages
    socket.on('chat-message', (messageData) => {
      socket.to(roomId).emit('chat-message', messageData);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      socket.to(roomId).emit('user-disconnected', socket.id);
    });
  });
});

// Apply global rate limiter
app.use(globalLimiter);

// API Health Check
app.get('/', (req, res) => {
  res.send('ClassOS API is running...');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/livekit', livekitRoutes);
app.use('/api/classrooms', classroomRoutes);
app.use('/api/timetables', timetableRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/admin', adminRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

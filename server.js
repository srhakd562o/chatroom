const express = require('express');
const http = require('http');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const initSocket = require('./io-socket/index');

const app = express();
const server = http.createServer(app);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CSP header (allow inline dev scripts if needed)
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; connect-src 'self' http://localhost:3000; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'"
  );
  next();
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/auth', authRoutes);

// Root route → login page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Socket.IO
initSocket(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

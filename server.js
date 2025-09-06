const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Store for pending commands
let pendingCommands = [];
let connectedClients = [];

// API Routes

// Handshake endpoint - C++ loader registers itself
app.post('/api/handshake', (req, res) => {
    console.log('[API] Handshake received from C++ loader');
    console.log('Client info:', req.body);
    
    const clientInfo = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        userAgent: req.headers['user-agent'] || 'Unknown',
        ip: req.ip || req.connection.remoteAddress,
        ...req.body
    };
    
    // Add to connected clients
    connectedClients.push(clientInfo);
    
    res.json({
        success: true,
        message: 'Handshake successful',
        clientId: clientInfo.id,
        serverTime: new Date().toISOString()
    });
});

// Commands endpoint - C++ loader checks for pending commands
app.get('/api/commands', (req, res) => {
    if (pendingCommands.length > 0) {
        const command = pendingCommands.shift(); // Get and remove first command
        console.log('[API] Sending command to C++ loader:', command);
        res.json(command);
    } else {
        res.json({ action: 'none' });
    }
});

// Trigger endpoint - Web interface sends commands to C++ loader
app.post('/api/trigger-loader', (req, res) => {
    console.log('[API] Trigger request received from web interface');
    console.log('Request body:', req.body);
    
    const { action = 'trigger', source = 'web_interface' } = req.body;
    
    // Add command to pending queue
    const command = {
        action: action,
        message: action === 'spoof_volumes' ? 'Volume spoofing initiated!' : 'Hello from Woofer.pro Web Interface!',
        timestamp: new Date().toISOString(),
        source: source
    };
    
    pendingCommands.push(command);
    
    res.json({
        success: true,
        message: 'Command queued for C++ loader',
        commandId: Date.now().toString(),
        queueLength: pendingCommands.length
    });
});

// Status endpoint - Get server and client status
app.get('/api/status', (req, res) => {
    res.json({
        server: {
            status: 'running',
            uptime: process.uptime(),
            timestamp: new Date().toISOString()
        },
        clients: {
            connected: connectedClients.length,
            list: connectedClients.slice(-5) // Last 5 clients
        },
        commands: {
            pending: pendingCommands.length,
            queue: pendingCommands
        }
    });
});

// Custom message endpoint - Send custom message to C++ loader
app.post('/api/send-message', (req, res) => {
    const { message } = req.body;
    
    if (!message) {
        return res.status(400).json({
            success: false,
            error: 'Message is required'
        });
    }
    
    const command = {
        action: 'show_message',
        message: message,
        timestamp: new Date().toISOString(),
        source: 'web_interface'
    };
    
    pendingCommands.push(command);
    
    res.json({
        success: true,
        message: 'Custom message queued for C++ loader',
        commandId: Date.now().toString()
    });
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('========================================');
    console.log('     Woofer.pro Web Server Started     ');
    console.log('========================================');
    console.log(`Server running at: http://localhost:${PORT}`);
    console.log(`API endpoints available:`);
    console.log(`  POST /api/handshake     - C++ loader registration`);
    console.log(`  GET  /api/commands      - C++ loader command polling`);
    console.log(`  POST /api/trigger-loader - Web interface trigger`);
    console.log(`  POST /api/send-message  - Send custom message`);
    console.log(`  GET  /api/status        - Server status`);
    console.log('========================================');
    console.log('Waiting for connections...');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n[Server] Shutting down gracefully...');
    process.exit(0);
});
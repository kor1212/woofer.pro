# Woofer.pro Web-to-C++ Communication System

This project implements a complete web-to-C++ communication system where a web interface can send commands to a C++ loader application, which will display message boxes in response.

## Project Structure

```
wooferv2/
├── WooferPro/                 # Visual Studio C++ Project
│   ├── WooferPro.sln         # Visual Studio Solution
│   └── WooferPro/            # Project Files
│       ├── WooferPro.vcxproj # Visual Studio Project
│       ├── main.cpp          # Main application entry point
│       ├── WebLoader.h       # WebLoader class header
│       └── WebLoader.cpp     # WebLoader class implementation
├── css/
│   └── styles.css            # Website styles
├── js/
│   └── script.js             # Website JavaScript with trigger functionality
├── index.html                # Main website
├── server.js                 # Node.js API server
├── package.json              # Node.js dependencies
├── start_server.bat          # Batch file to start web server
├── build_loader.bat          # Batch file to build C++ loader
└── README.md                 # This file
```

## System Architecture

1. **Web Interface** (`index.html`) - Contains a "Test" tab with a trigger button
2. **Node.js API Server** (`server.js`) - Handles communication between web and C++
3. **C++ Loader** (`WooferPro/`) - Listens for commands and shows message boxes

## Setup Instructions

### Prerequisites

- **Node.js** (v14 or higher) - Download from [nodejs.org](https://nodejs.org/)
- **Visual Studio 2019/2022** with C++ development tools
- **Windows 10/11** (for MessageBox functionality)

### Step 1: Setup Web Server

1. Open Command Prompt in the project directory
2. Run the server setup:
   ```bash
   start_server.bat
   ```
   Or manually:
   ```bash
   npm install
   node server.js
   ```

3. The server will start on `http://localhost:3000`

### Step 2: Build C++ Loader

#### Option A: Using Visual Studio (Recommended)
1. Open `WooferPro/WooferPro.sln` in Visual Studio
2. Build the solution (Ctrl+Shift+B)
3. Run the executable from `WooferPro/WooferPro/x64/Debug/` or `Release/`

#### Option B: Using Command Line
1. Run the build script:
   ```bash
   build_loader.bat
   ```
2. This requires MinGW/GCC to be installed and in PATH

### Step 3: Test the System

1. **Start the web server** (Step 1)
2. **Run the C++ loader** (Step 2)
3. **Open the website** at `http://localhost:3000`
4. **Navigate to the "Test" tab**
5. **Click "Trigger Loader"** button
6. **Check for message box** from the C++ application

## How It Works

### Communication Flow

1. **C++ Loader Startup**:
   - Initializes WinINet HTTP client
   - Sends handshake to `/api/handshake`
   - Starts polling `/api/commands` every 2 seconds

2. **Web Interface Trigger**:
   - User clicks "Trigger Loader" button
   - JavaScript sends POST to `/api/trigger-loader`
   - Server queues command for C++ loader

3. **Command Execution**:
   - C++ loader polls and receives command
   - Displays Windows MessageBox with the message
   - Command is removed from queue

### API Endpoints

- `POST /api/handshake` - C++ loader registration
- `GET /api/commands` - C++ loader command polling
- `POST /api/trigger-loader` - Web interface trigger
- `POST /api/send-message` - Send custom message
- `GET /api/status` - Server and client status

## Troubleshooting

### Web Server Issues
- **Port 3000 in use**: Change PORT in `server.js`
- **Dependencies missing**: Run `npm install`
- **Node.js not found**: Install Node.js and add to PATH

### C++ Loader Issues
- **Compilation errors**: Ensure Visual Studio C++ tools are installed
- **WinINet errors**: Check Windows version and internet connectivity
- **Connection failed**: Ensure web server is running on localhost:3000

### Communication Issues
- **No message box**: Check C++ loader console for errors
- **API errors**: Check browser developer console
- **Handshake failed**: Verify server is running and accessible

## Development Notes

### Extending the System

1. **Add new commands**: Modify `parseResponse()` in `WebLoader.cpp`
2. **Custom API endpoints**: Add routes in `server.js`
3. **Enhanced UI**: Modify `index.html` and `script.js`

### Security Considerations

- This is a development/testing system
- No authentication implemented
- Local network only (localhost)
- For production use, add proper security measures

## License

This project is for educational and development purposes.
# 🔧 API Configuration Guide

## Dynamic IP Handling

This project now includes a robust API configuration system that handles IP address changes automatically and provides better error handling.

## 📁 Files Structure

```
src/
├── config/
│   └── api.ts          # Main API configuration
├── services/
│   └── api.ts          # API service (updated to use config)
└── utils/
    └── ipHelper.ts     # IP management utilities
```

## 🚀 Quick Start

### When Your IP Address Changes:

1. **Find your new IP address:**
   ```bash
   # Windows
   ipconfig | findstr "IPv4"
   
   # Mac/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

2. **Update the configuration:**
   - Open `src/config/api.ts`
   - Update `devConfig.baseUrl` with your new IP
   - Update `getCurrentIP()` return value

3. **Restart your mobile app**

## ⚙️ Configuration Options

### Development vs Production

The system automatically switches between development and production configurations:

- **Development:** Uses your local IP address
- **Production:** Uses your domain name

### Timeout and Retry Settings

```typescript
// Development (more lenient)
timeout: 10000,        // 10 seconds
retryAttempts: 3,      // Retry 3 times

// Production (more strict)
timeout: 15000,        // 15 seconds
retryAttempts: 2,      // Retry 2 times
```

## 🔄 Automatic Retry Logic

The API service now includes:

- **Exponential backoff** between retries
- **Request timeout** handling
- **Token refresh** on 401 errors
- **Automatic retry** on network failures

## 🛠️ Advanced Features

### Custom IP Detection

You can enhance the IP detection by installing additional packages:

```bash
npm install react-native-network-info
```

Then update `getLocalIPAddress()` in `api.ts` to use real network detection.

### Environment Variables

For even more flexibility, you can use environment variables:

```typescript
// In your config
baseUrl: process.env.API_BASE_URL || 'http://192.168.1.5:8080/api'
```

## 🐛 Troubleshooting

### Common Issues:

1. **"Network request failed"**
   - Check if your IP address has changed
   - Verify the backend is running
   - Check CORS configuration

2. **"Timeout" errors**
   - Increase timeout in config
   - Check network connectivity
   - Verify backend response time

3. **"Access denied" errors**
   - Check CORS configuration in backend
   - Verify IP is in allowed origins

## 📝 Example Configuration

```typescript
// src/config/api.ts
const devConfig: ApiConfig = {
  baseUrl: 'http://192.168.1.5:8080/api', // Your current IP
  timeout: 10000,
  retryAttempts: 3,
};
```

## 🔒 Security Notes

- Never commit real production URLs to version control
- Use environment variables for production secrets
- Keep development IPs in config for team convenience

## 📞 Support

If you encounter issues:

1. Check the console logs for detailed error messages
2. Verify your IP address hasn't changed
3. Ensure the backend is running and accessible
4. Check CORS configuration in the backend

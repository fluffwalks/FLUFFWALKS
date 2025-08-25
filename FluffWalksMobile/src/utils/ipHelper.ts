import { updateDevIP } from '../config/api';

/**
 * IP Address Helper Utility
 * 
 * When your IP address changes, follow these steps:
 * 
 * 1. Find your new IP address:
 *    - Windows: Run "ipconfig" in cmd and look for "IPv4 Address"
 *    - Mac/Linux: Run "ifconfig" in terminal and look for "inet"
 * 
 * 2. Update the IP in src/config/api.ts:
 *    - Change the baseUrl in devConfig
 *    - Update the return value in getCurrentIP()
 * 
 * 3. Restart your mobile app
 */

export const IP_HELP_COMMANDS = {
  windows: 'ipconfig | findstr "IPv4"',
  mac: 'ifconfig | grep "inet " | grep -v 127.0.0.1',
  linux: 'hostname -I'
};

export const updateIPAddress = (newIP: string) => {
  console.log('🔧 IP Address Update Instructions:');
  console.log('=====================================');
  console.log(`New IP detected: ${newIP}`);
  console.log('');
  console.log('📝 Manual Update Required:');
  console.log('1. Open: src/config/api.ts');
  console.log('2. Update devConfig.baseUrl to:');
  console.log(`   baseUrl: 'http://${newIP}:8080/api'`);
  console.log('3. Update getCurrentIP() return value to:');
  console.log(`   return '${newIP}';`);
  console.log('4. Restart your mobile app');
  console.log('');
  console.log('💡 Tip: You can also run this command to find your IP:');
  console.log(process.platform === 'win32' ? IP_HELP_COMMANDS.windows : IP_HELP_COMMANDS.mac);
  
  // Log the update for debugging
  updateDevIP(newIP);
};

export const getIPFromCommand = (): string => {
  // This would ideally run the system command, but React Native doesn't allow this
  // For now, return instructions
  return 'Run the command manually and update the config file';
};

export const validateIPAddress = (ip: string): boolean => {
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(ip);
};

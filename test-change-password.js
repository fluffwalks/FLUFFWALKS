// Test script for change password endpoint
const fetch = require('node-fetch');

async function testChangePassword() {
  const baseUrl = 'http://localhost:8080';
  
  try {
    // First, login to get a token
    console.log('Logging in...');
    const loginResponse = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com', // Replace with actual test user
        password: 'password123'    // Replace with actual test password
      })
    });
    
    if (!loginResponse.ok) {
      const errorData = await loginResponse.json();
      console.error('Login failed:', errorData);
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.accessToken;
    console.log('Login successful, token received');
    
    // Now test change password
    console.log('Testing change password...');
    const changePasswordData = {
      currentPassword: 'password123',
      newPassword: 'newPassword123',
      confirmPassword: 'newPassword123'
    };
    
    console.log('Sending data:', JSON.stringify(changePasswordData, null, 2));
    
    const changeResponse = await fetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(changePasswordData)
    });
    
    console.log('Response status:', changeResponse.status);
    const responseData = await changeResponse.json();
    console.log('Response data:', JSON.stringify(responseData, null, 2));
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testChangePassword();

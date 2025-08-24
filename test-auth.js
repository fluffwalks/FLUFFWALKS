const API_BASE_URL = 'http://localhost:8080/api';

// Test data
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  username: 'johndoe',
  password: 'TestPass123!',
  confirmPassword: 'TestPass123!',
  role: 'PET_OWNER',
  phoneNumber: '+1234567890'
};

const testLogin = {
  email: 'john.doe@example.com',
  password: 'TestPass123!',
  rememberMe: false
};

async function testAuth() {
  console.log('🧪 Testing FluffWalks Authentication API...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing Health Check...');
    const healthResponse = await fetch(`${API_BASE_URL}/auth/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health Check:', healthData);
    console.log('');

    // Test 2: User Registration
    console.log('2️⃣ Testing User Registration...');
    const registerResponse = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser)
    });
    
    if (registerResponse.ok) {
      const registerData = await registerResponse.json();
      console.log('✅ Registration Successful:', {
        accessToken: registerData.accessToken ? '✅ Present' : '❌ Missing',
        refreshToken: registerData.refreshToken ? '✅ Present' : '❌ Missing',
        user: registerData.user ? '✅ Present' : '❌ Missing'
      });
      
      // Store tokens for next tests
      const { accessToken, refreshToken } = registerData;
      
      // Test 3: User Login
      console.log('\n3️⃣ Testing User Login...');
      const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testLogin)
      });
      
      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        console.log('✅ Login Successful:', {
          accessToken: loginData.accessToken ? '✅ Present' : '❌ Missing',
          refreshToken: loginData.refreshToken ? '✅ Present' : '❌ Missing',
          user: loginData.user ? '✅ Present' : '❌ Missing'
        });
        
        // Test 4: Get Current User (Protected Endpoint)
        console.log('\n4️⃣ Testing Protected Endpoint (Get Current User)...');
        const meResponse = await fetch(`${API_BASE_URL}/auth/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          }
        });
        
        if (meResponse.ok) {
          const meData = await meResponse.json();
          console.log('✅ Protected Endpoint Access:', meData);
        } else {
          console.log('❌ Protected Endpoint Failed:', meResponse.status, meResponse.statusText);
        }
        
        // Test 5: Token Refresh
        console.log('\n5️⃣ Testing Token Refresh...');
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken })
        });
        
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          console.log('✅ Token Refresh Successful:', {
            accessToken: refreshData.accessToken ? '✅ Present' : '❌ Missing',
            refreshToken: refreshData.refreshToken ? '✅ Present' : '❌ Missing'
          });
        } else {
          console.log('❌ Token Refresh Failed:', refreshResponse.status, refreshResponse.statusText);
        }
        
        // Test 6: Logout
        console.log('\n6️⃣ Testing Logout...');
        const logoutResponse = await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          }
        });
        
        if (logoutResponse.ok) {
          const logoutData = await logoutResponse.json();
          console.log('✅ Logout Successful:', logoutData);
        } else {
          console.log('❌ Logout Failed:', logoutResponse.status, logoutResponse.statusText);
        }
        
      } else {
        const errorData = await loginResponse.json();
        console.log('❌ Login Failed:', errorData);
      }
      
    } else {
      const errorData = await registerResponse.json();
      console.log('❌ Registration Failed:', errorData);
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
  
  console.log('\n🏁 Authentication API testing completed!');
}

// Run the test
testAuth();

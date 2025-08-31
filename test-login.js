const axios = require('axios');

// Login credentials
const loginData = {
  email: 'demo@example.com',
  password: 'demo123456'
};

async function testLogin() {
  try {
    console.log('🔐 Testing login...');
    console.log('📧 Email:', loginData.email);
    console.log('🔑 Password:', loginData.password);
    
    const response = await axios.post('http://localhost:3000/api/auth/signin', loginData);
    
    console.log('✅ Login successful!');
    console.log('🎉 Welcome back!');
    console.log('🔑 Token received:', response.data.token ? 'Yes' : 'No');
    
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('❌ Invalid credentials');
    } else if (error.response && error.response.status === 404) {
      console.log('❌ User not found - account may not exist');
    } else {
      console.error('❌ Error during login:', error.message);
    }
  }
}

testLogin();

const axios = require('axios');

// Account credentials
const accountData = {
  firstName: 'Demo',
  lastName: 'User',
  email: 'demo@example.com',
  password: 'demo123456'
};

async function createAccount() {
  try {
    console.log('Creating account...');
    console.log('Email:', accountData.email);
    console.log('Password:', accountData.password);
    
    const response = await axios.post('http://localhost:3000/api/auth/signup', accountData);
    
    console.log('✅ Account created successfully!');
    console.log('📧 Email:', accountData.email);
    console.log('🔑 Password:', accountData.password);
    console.log('🎉 You can now login with these credentials');
    
  } catch (error) {
    if (error.response && error.response.status === 409) {
      console.log('ℹ️  Account already exists!');
      console.log('📧 Email:', accountData.email);
      console.log('🔑 Password:', accountData.password);
      console.log('🎉 You can login with these credentials');
    } else {
      console.error('❌ Error creating account:', error.message);
    }
  }
}

createAccount();

async function runTests() {
  console.log('🧪 Starting programatic REST API flow tests against http://localhost:4000/api...');

  // Test 1: Register a new student
  try {
    const registerPayload = {
      email: `test_student_${Date.now()}@example.com`,
      password: 'password123',
      name: 'Test Student',
      role: 'STUDENT'
    };
    
    console.log('\n--- 1. Testing Registration Endpoint (/api/auth/register) ---');
    console.log('Payload:', JSON.stringify(registerPayload, null, 2));

    const regResponse = await fetch('http://localhost:4000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerPayload)
    });

    const regData = await regResponse.json() as any;
    console.log('Status Code:', regResponse.status);
    console.log('Response:', JSON.stringify(regData, null, 2));

    if (regResponse.status === 201 && regData.accessToken) {
      console.log('✅ Student registration and automatic token generation is working perfectly!');
    } else {
      console.error('❌ Registration test failed');
    }

    // Test 2: Log in as the seeded Tutor (sarah@dersoo.com)
    const loginPayload = {
      email: 'sarah@dersoo.com',
      password: 'password'
    };

    console.log('\n--- 2. Testing Tutor Login Endpoint (/api/auth/login) ---');
    console.log('Payload:', JSON.stringify(loginPayload, null, 2));

    const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginPayload)
    });

    const loginData = await loginResponse.json() as any;
    console.log('Status Code:', loginResponse.status);
    console.log('Response:', JSON.stringify(loginData, null, 2));

    if (loginResponse.status === 201 && loginData.accessToken && loginData.user.role === 'TUTOR') {
      console.log('✅ Seeded Tutor login and database session fetching is working perfectly!');
    } else {
      console.error('❌ Tutor login test failed');
    }

  } catch (err: any) {
    console.error('❌ Test script execution failed:', err.message);
  }
}

runTests();

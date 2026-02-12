
const API_URL = 'http://localhost:3000/api';

async function testBackend() {
    try {
        console.log('Testing Backend API...');

        // 1. Login as Admin
        console.log('1. Logging in as Admin...');
        const loginResponse = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'admin',
                password: 'Admin@123456'
            })
        });

        const loginData = await loginResponse.json() as any;

        if (loginData.success) {
            console.log('✅ Login Successful');
            const token = loginData.token;
            const headers = { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            // 2. Test Get All Users
            console.log('\n2. Testing GET /api/auth/users...');
            try {
                const usersResponse = await fetch(`${API_URL}/auth/users`, { headers });
                const usersData = await usersResponse.json() as any;

                if (usersData.success) {
                    console.log(`✅ Get All Users Successful. Found ${usersData.data.length} users.`);
                } else {
                    console.error('❌ Get All Users Failed:', usersData);
                }
            } catch (error: any) {
                console.error('❌ Get All Users Error:', error.message);
            }

            // 3. Test Analytics
            console.log('\n3. Testing GET /api/requests/analytics...');
            try {
                const analyticsResponse = await fetch(`${API_URL}/requests/analytics`, { headers });
                const analyticsData = await analyticsResponse.json() as any;

                if (analyticsData.success) {
                    console.log('✅ Get Analytics Successful.');
                    console.log('   - Status Counts:', analyticsData.data.byStatus.length);
                    console.log('   - Monthly Trends:', analyticsData.data.monthlyTrends.length);
                    console.log('   - Technician Performance:', analyticsData.data.technicianPerformance.length);
                } else {
                    console.error('❌ Get Analytics Failed:', analyticsData);
                }
            } catch (error: any) {
                console.error('❌ Get Analytics Error:', error.message);
            }

        } else {
            console.error('❌ Login Failed:', loginData);
        }

    } catch (error: any) {
        console.error('❌ maintainance-backend check failed:', error.message);
    }
}

testBackend();

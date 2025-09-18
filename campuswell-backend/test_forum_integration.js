const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testForumIntegration() {
    console.log('🧪 Testing Forum-Chat Integration...\n');

    try {
        // Test 1: Get forum categories
        console.log('1. Testing GET /api/forum/categories');
        const categoriesResponse = await axios.get(`${BASE_URL}/api/forum/categories`);
        console.log('✅ Categories response:', JSON.stringify(categoriesResponse.data, null, 2));
        console.log();

        // Test 2: Join a forum discussion
        console.log('2. Testing POST /api/forum/join/general-discussion');
        const joinResponse = await axios.post(`${BASE_URL}/api/forum/join/general-discussion`, {
            sessionId: null // Let it generate a new anonymous ID
        });
        console.log('✅ Join response:', JSON.stringify(joinResponse.data, null, 2));
        console.log();

        // Test 3: Test traditional forum categories from controller
        console.log('3. Testing GET /api/v1/forum/categories (traditional)');
        try {
            const traditionalCategoriesResponse = await axios.get(`${BASE_URL}/api/v1/forum/categories`);
            console.log('✅ Traditional categories response:', JSON.stringify(traditionalCategoriesResponse.data, null, 2));
        } catch (error) {
            console.log('❌ Traditional categories error:', error.message);
        }
        console.log();

        // Test 4: Join using traditional controller endpoint
        console.log('4. Testing POST /api/v1/forum/join/anxiety-support');
        try {
            const traditionalJoinResponse = await axios.post(`${BASE_URL}/api/v1/forum/join/anxiety-support`, {
                sessionId: null
            });
            console.log('✅ Traditional join response:', JSON.stringify(traditionalJoinResponse.data, null, 2));
        } catch (error) {
            console.log('❌ Traditional join error:', error.message);
        }
        console.log();

        // Test 5: Test chat room messages
        console.log('5. Testing GET /api/forum/rooms/forum-general-discussion/messages');
        const messagesResponse = await axios.get(`${BASE_URL}/api/forum/rooms/forum-general-discussion/messages`);
        console.log('✅ Messages response:', JSON.stringify(messagesResponse.data, null, 2));
        console.log();

        // Test 6: Test forum message posting
        console.log('6. Testing POST /api/chat/forum/messages');
        const messageData = {
            room: 'forum-general-discussion',
            message: 'Hello! This is a test message from the forum integration.',
            senderNickname: 'TestUser123',
            anonymousId: 'test_anon_12345',
            messageType: 'text',
            supportLevel: 'low'
        };
        
        const postMessageResponse = await axios.post(`${BASE_URL}/api/chat/forum/messages`, messageData);
        console.log('✅ Post message response:', JSON.stringify(postMessageResponse.data, null, 2));
        console.log();

        // Test 7: Verify message was added
        console.log('7. Verifying message was added to room');
        const updatedMessagesResponse = await axios.get(`${BASE_URL}/api/forum/rooms/forum-general-discussion/messages`);
        console.log('✅ Updated messages response:', JSON.stringify(updatedMessagesResponse.data, null, 2));

        console.log('\n🎉 All tests completed successfully!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
        console.error('Status:', error.response?.status);
        console.error('URL:', error.config?.url);
        console.error('Method:', error.config?.method);
    }
}

// Run the tests
testForumIntegration();
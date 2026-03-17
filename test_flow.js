const assert = require('assert');

const BASE_URL = 'http://localhost:3000/api/v1'; // Appending base path
let token = '';

async function run() {
    try {
        console.log("Registering user...");
        const username = "testuser" + Date.now();
        const password = "Password123!";
        
        let regRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password: password,
                email: `${username}@example.com`
            })
        });
        if (!regRes.ok) console.log("Register failed (maybe already exists):", await regRes.text());

        console.log("Logging in...");
        let loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        if (!loginRes.ok) throw new Error(await loginRes.text());
        token = await loginRes.text();
        console.log("Token:", token.substring(0, 20) + "...");

        console.log("Testing /auth/m (chức năng /m)...");
        let mRes = await fetch(`${BASE_URL}/auth/m`, {
            headers: {
                Authorization: token
            }
        });
        if (!mRes.ok) throw new Error(await mRes.text());
        const mData = await mRes.json();
        console.log("/m response:", mData.username);

        console.log("Testing password validation (short password)...");
        const invalidPassword = "123";
        let cpInvalidRes = await fetch(`${BASE_URL}/auth/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: token
            },
            body: JSON.stringify({
                oldPassword: password,
                newPassword: invalidPassword
            })
        });
        console.log("Invalid password change response:", cpInvalidRes.status, await cpInvalidRes.text());

        console.log("Testing password change (success)...");
        const newPassword = "NewPassword123@";
        let cpRes = await fetch(`${BASE_URL}/auth/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: token
            },
            body: JSON.stringify({
                oldPassword: password,
                newPassword: newPassword
            })
        });
        if (!cpRes.ok) throw new Error(await cpRes.text());
        console.log("Change password response:", await cpRes.text());

        console.log("Logging in with new password...");
        let loginRes2 = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password: newPassword
            })
        });
        if (!loginRes2.ok) throw new Error(await loginRes2.text());
        console.log("Token 2:", (await loginRes2.text()).substring(0, 20) + "...");

        console.log("All tests passed!");
    } catch (err) {
        console.error("Test failed:", err.message);
    }
}
run();

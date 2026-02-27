const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function main() {
    let client;
    try {
        console.log("Connecting to database...");
        client = await pool.connect();
        console.log("Connected.");

        const roles = [
            ['STUDENT', 'Student role'],
            ['INSTRUCTOR', 'Instructor role'],
            ['ADMIN', 'Administrator role']
        ];

        for (const [name, desc] of roles) {
            console.log(`Seeding role: ${name}`);
            try {
                await client.query(`
          INSERT INTO "roles" ("name", "description", "createdAt", "updatedAt") 
          VALUES ($1, $2, NOW(), NOW())
          ON CONFLICT ("name") DO NOTHING
        `, [name, desc]);
                console.log(`Seeded role: ${name} (Success)`);
            } catch (qErr) {
                console.error(`Failed to seed role ${name}:`, qErr.message);
            }
        }

        // Create Admin User
        console.log("Seeding Admin User...");
        const adminRole = await client.query('SELECT id FROM "roles" WHERE name = $1', ['ADMIN']);

        if (adminRole.rows.length > 0) {
            const adminRoleId = adminRole.rows[0].id; // BigInt
            const adminEmail = 'admin@easygopass.com';

            // Check if admin exists
            const existingAdmin = await client.query('SELECT id FROM "User" WHERE email = $1', [adminEmail]);

            if (existingAdmin.rows.length === 0) {
                const bcrypt = require('bcryptjs'); // Ensure bcryptjs is available, usually it is in node_modules from project
                const { v4: uuidv4 } = require('uuid');
                const passwordHash = await bcrypt.hash('admin123', 10);

                await client.query(`
                    INSERT INTO "User" ("id", "firstName", "lastName", "email", "passwordHash", "roleId", "isActive", "createdAt", "updatedAt")
                    VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
                `, [uuidv4(), 'Super', 'Admin', adminEmail, passwordHash, adminRoleId]);
                console.log(`Seeded Admin User: ${adminEmail} (Success)`);
            } else {
                console.log(`Admin User ${adminEmail} already exists.`);
            }
        } else {
            console.error("Admin role not found, cannot create admin user.");
        }
    } catch (err) {
        console.error('Error in main seeding function:', err);
    } finally {
        if (client) client.release();
        await pool.end();
        console.log("Pool ended.");
        process.exit(0);
    }
}

main();

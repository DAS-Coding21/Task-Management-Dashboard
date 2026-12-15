// Database configuration and initialization for the Task Management Dashboard application.

const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

// Initialize and connect to the SQLite database.
const initializeDatabase = async () => {
    try {
        // Open SQLite database
        const db = await open({
            filename: path.join(__dirname, '../database/taskFlow.db'),
            driver: sqlite3.Database
        });

        // Create the "users" table if it doesn't exist
        await db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL
            );
        `);
        await db.exec(`
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);
        console.log('✅ Database connected and tables are ready.');
        return db;

    } catch (error) {
        console.error('Database initialization error:', error.message);
        throw error;
    }
};

// Export the database initialization function for use in other parts of the application.
module.exports = initializeDatabase;
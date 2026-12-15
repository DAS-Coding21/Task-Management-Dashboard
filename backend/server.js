const express = require('express');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const app = express();
const cors = require('cors');

// import the database initialization function and route handlers for tasks and users
const initializeDatabase = require("./config/database");
const tasksRoute = require('./routes/tasksRoute');
const userRoute = require('./routes/userRoute');


// Middleware
app.use(express.json());
app.use(cors()); //

// Initialize Database and Server
const initializeDBAndServer = async (req, res) => {
    try {
        const db = await initializeDatabase();

        // Middleware to attach database connection to each request
        app.use((req, res, next) => {
            req.db = db;
            next();
        });

        // Use the route handlers
        app.use('/api/tasks', tasksRoute);
        app.use('/api/users', userRoute);
        app.use('/tasks', tasksRoute);
        app.use('/users', userRoute);

        // Start the server and listen on port 3000
        app.listen(3000, () => {
            console.log('Server is running on http://localhost:3000');
        });
    } catch (error) {
        console.error('❌ Database initialization error:', error.message);
        process.exit(1);
    }
};

initializeDBAndServer();
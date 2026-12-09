// created by express router to handle user-related routes and map them to the corresponding controller functions
const express = require("express");
const router = express.Router();

// Import controller functions for handling user-related operations
const {signUp, signIn} = require('../controllers/userController');

// User Sign Up Route
router.post('/register', signUp);

// User Sign In Route
router.post('/login', signIn);

// Export the router instance for use in other parts of the application.
module.exports = router;
// created by express router to handle task-related routes and map them to the corresponding controller functions

const express = require('express');

const router = express.Router(); // Router instance

// Import controller functions for handling task-related operations
const {getAllTasks,createTask,deleteTask,updateTaskStatus} = require('../controllers/tasksController');

// Create routes for task-related operations.
router.get('/:userId', getAllTasks);
router.post('/',createTask);
router.put('/:userId', updateTaskStatus);
router.delete('/:userId', deleteTask);


// Export the router instance for use in other parts of the application.
module.exports = router;

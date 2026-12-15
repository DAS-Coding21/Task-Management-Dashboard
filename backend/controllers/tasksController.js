// This file contains the controller functions for handling task-related operations.
// Get All Tasks for a User
const getAllTasks = async (req, res) => {
    const userId = req.params.userId;

    try { // Query the database to retrieve all tasks associated with the specified user ID
        const getAllTaskQuery = await req.db.all(
            `SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC`,
            [userId]
        )

        res.json({
            success: true,
            tasks: getAllTaskQuery
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving Tasks',
            error: error.message
        });
    }
}

// Create a New Task
const createTask = async (req, res) => {
    const userId = req.body.id ?? req.body.userId;
    const title = req.body.title ?? req.body.taskTitle;

    if (!userId || !title || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: 'User ID and task title are required.'
        });
    }

    try { // Insert a new task into the database with the provided user ID and title, setting the status to 'pending'
        const taskResult = await req.db.run(
            `INSERT INTO tasks (user_id, title, status)
        VALUES (?, ?, 'pending')`,
            [userId, title.trim()]
        );

        // Check if the task was successfully created by verifying the number of changes made in the database
        if (taskResult.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Please try again"
            });
        }

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task: { id: taskResult.lastID, user_id: userId, title: title.trim(), status: 'pending' }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating Task',
            error: error.message
        });
    }
}

// Update Task Status
const updateTaskStatus = async (req, res) => {
    const userId = req.params.userId;
    const { status } = req.body;

    if (!['pending', 'completed'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Status must be pending or completed.'
        });
    }

    try { // Update the status of a task in the database based on the provided user ID and new status
        const updateTaskStatusQuery = await req.db.run(
            `UPDATE tasks SET status = ? WHERE id = ?`,
            [status, userId]
        );

        if (updateTaskStatusQuery.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Please try again"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task status updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating task status",
            error: error.message
        })
    }
}

// Delete a Task
const deleteTask = async (req, res) => {
    const userId = req.params.userId;

    try { // Delete a task from the database based on the provided user ID
        const deleteTaskQuery = await req.db.run(
            `DELETE FROM tasks WHERE id = ?`,
            [userId]
        );

        if (deleteTaskQuery.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Please try again"
            });
        }

        res.status(201).json({
            success: true,
            message: "Task deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error deleting Task",
            error: error.message
        })
    }
}

// Export the controller functions for use in other parts of the application.
module.exports = { getAllTasks, createTask, deleteTask, updateTaskStatus};
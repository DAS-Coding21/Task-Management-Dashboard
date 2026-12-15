// User Controller Functions (to handle user-related operations such as sign-up and sign-in)

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const jwtSecret = process.env.JWT_SECRET || 'development-secret';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1d';

// Sign Up Endpoint
const signUp = async (req, res) => {
    const { signUpUsername, name, email, password } = req.body;

    if (!signUpUsername || !name || !email || !password) {
        return res.status(400).json({
            message: 'All fields are required.'
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            message: 'Invalid email format.'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters long.'
        });
    }

    try {
        const userSignUpQuery = await req.db.get(
            `SELECT * FROM users WHERE email = ?`,
            [email]
        );

        if (userSignUpQuery === undefined) {
            // Important: Encrypt password securely
            const hashedPassword = await bcrypt.hash(password, 10);

            const createUserQuery = await req.db.run(
                `INSERT INTO users (username, name, email, password)
                VALUES (?, ?, ?, ?)`,
                [signUpUsername, name, email, hashedPassword]
            );

            res.status(201).json({
                success: true,
                message: 'User registered successfully!',
                user: { id: createUserQuery.lastID, signUpUsername, name, email }
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'User with this email already exists.'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.',
            error: error.message
        });
    }
}

// Sign In Endpoint
const signIn = async (req, res) => {
    const { signInUsernameVal, userPaswordVal } = req.body;

    if (!signInUsernameVal || !userPaswordVal) {
        return res.status(400).json({
            message: 'All fields are required.'
        });
    }

    try {
        const userSignInQuery = await req.db.get(
            `SELECT * FROM users WHERE username = ?`,
            [signInUsernameVal]
        );

        if (userSignInQuery === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Invalid User ID'
            });
        } else {
            // Important: Compare the provided password with the hashed password stored in the database
            const compareHashedPassword = await bcrypt.compare(userPaswordVal, userSignInQuery.password);
            if (compareHashedPassword === true) {
                const token = jwt.sign(
                    { userName: userSignInQuery.id },
                    jwtSecret,
                    { expiresIn: jwtExpiresIn }
                );
                return res.status(200).json({
                    success: true,
                    message: 'Login Successfully',
                    user: {
                        id: userSignInQuery.id,
                        username: userSignInQuery.username,
                        token: token,
                        // name: userSignInQuery.name,
                        // email: userSignInQuery.email
                    }
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: 'Incorrect Password'
                });
            }
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error. Please try again.',
            error: error.message
        });
    }
}


// Export the controller functions for use in other parts of the application.
module.exports = {
    signUp,
    signIn
};
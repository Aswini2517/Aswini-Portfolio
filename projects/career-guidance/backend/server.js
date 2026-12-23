const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const db = require("./db");

const app = express();

// ================================
// Middleware
// ================================

app.use(cors());
app.use(express.json());


// ================================
// Test Route
// ================================

app.get("/", (req, res) => {
    res.json({
        message: "AI Career Guidance Backend is running successfully!"
    });
});


// ================================
// REGISTER API
// ================================

app.post("/api/register", async (req, res) => {

    const { full_name, email, password } = req.body;

    // Check required fields
    if (!full_name || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    try {

        // Check whether email already exists
        db.query(
            "SELECT * FROM users WHERE email = ?",
            [email],
            async (err, results) => {

                if (err) {
                    console.error("Database error:", err);

                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                // Email already exists
                if (results.length > 0) {
                    return res.status(409).json({
                        message: "Email already registered"
                    });
                }

                // Hash password
                const hashedPassword = await bcrypt.hash(password, 10);

                // Insert new user
                db.query(
                    "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
                    [full_name, email, hashedPassword],
                    (err, result) => {

                        if (err) {
                            console.error("Registration error:", err);

                            return res.status(500).json({
                                message: "Registration failed"
                            });
                        }

                        return res.status(201).json({
                            message: "Registration successful"
                        });
                    }
                );
            }
        );

    } catch (error) {

        console.error("Server error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// ================================
// LOGIN API
// ================================

app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    // Find user by email
    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {

            if (err) {
                console.error("Database error:", err);

                return res.status(500).json({
                    message: "Database error"
                });
            }

            // User not found
            if (results.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const user = results[0];

            try {

                // Compare entered password with hashed password
                const passwordMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!passwordMatch) {
                    return res.status(401).json({
                        message: "Invalid email or password"
                    });
                }

                // Login successful
                return res.status(200).json({
                    message: "Login successful",
                    user: {
                        id: user.id,
                        full_name: user.full_name,
                        email: user.email
                    }
                });

            } catch (error) {

                console.error("Password comparison error:", error);

                return res.status(500).json({
                    message: "Server error"
                });
            }
        }
    );
});


// ================================
// Start Server
// ================================

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
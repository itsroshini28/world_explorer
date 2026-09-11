const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");

const db = require("./db");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

const JWT_SECRET =
    process.env.JWT_SECRET || "travel_explore_secret_2026";


/* =====================================
   MIDDLEWARE
===================================== */

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


/* =====================================
   HOME
===================================== */

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Travel Explore API is running"
    });

});


/* =====================================
   REGISTER
===================================== */

app.post("/api/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;


        /* Validation */

        if (!name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });

        }


        if (password.length < 6) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });

        }


        const cleanEmail =
            email.trim().toLowerCase();


        /* Check existing user */

        db.get(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail],
            async (err, user) => {

                if (err) {

                    console.error(err);

                    return res.status(500).json({
                        success: false,
                        message: "Database error."
                    });

                }


                if (user) {

                    return res.status(409).json({
                        success: false,
                        message: "Email already registered."
                    });

                }


                /* Hash password */

                const hashedPassword =
                    await bcrypt.hash(password, 10);


                /* Insert user */

                db.run(
                    `
                    INSERT INTO users
                    (name, email, password)
                    VALUES (?, ?, ?)
                    `,
                    [
                        name.trim(),
                        cleanEmail,
                        hashedPassword
                    ],
                    function (err) {

                        if (err) {

                            console.error(err);

                            return res.status(500).json({
                                success: false,
                                message: "Could not create account."
                            });

                        }


                        res.status(201).json({

                            success: true,

                            message:
                                "Account created successfully.",

                            userId: this.lastID

                        });

                    }
                );

            }
        );

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

});


/* =====================================
   LOGIN
===================================== */

app.post("/api/login", (req, res) => {

    const {
        email,
        password
    } = req.body;


    /* Validation */

    if (!email || !password) {

        return res.status(400).json({

            success: false,

            message:
                "Email and password are required."

        });

    }


    const cleanEmail =
        email.trim().toLowerCase();


    /* Find user */

    db.get(
        "SELECT * FROM users WHERE email = ?",
        [cleanEmail],
        async (err, user) => {

            if (err) {

                console.error(err);

                return res.status(500).json({

                    success: false,

                    message: "Database error."

                });

            }


            /* User doesn't exist */

            if (!user) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password."

                });

            }


            /* Compare password */

            const passwordMatch =
                await bcrypt.compare(
                    password,
                    user.password
                );


            if (!passwordMatch) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password."

                });

            }


            /* Create JWT */

            const token = jwt.sign(

                {
                    id: user.id,
                    email: user.email
                },

                JWT_SECRET,

                {
                    expiresIn: "2h"
                }

            );


            /* Send response */

            res.json({

                success: true,

                message: "Login successful.",

                token: token,

                user: {

                    id: user.id,

                    name: user.name,

                    email: user.email

                }

            });

        }

    );

});


/* =====================================
   VERIFY TOKEN
===================================== */

app.get("/api/profile", (req, res) => {

    const authHeader =
        req.headers.authorization;


    if (!authHeader) {

        return res.status(401).json({

            success: false,

            message: "Authorization token required."

        });

    }


    const token =
        authHeader.split(" ")[1];


    try {

        const decoded =
            jwt.verify(token, JWT_SECRET);


        db.get(
            "SELECT id, name, email, created_at FROM users WHERE id = ?",
            [decoded.id],
            (err, user) => {

                if (err) {

                    return res.status(500).json({

                        success: false,

                        message: "Database error."

                    });

                }


                if (!user) {

                    return res.status(404).json({

                        success: false,

                        message: "User not found."

                    });

                }


                res.json({

                    success: true,

                    user: user

                });

            }
        );

    } catch (error) {

        return res.status(401).json({

            success: false,

            message: "Invalid or expired token."

        });

    }

});


/* =====================================
   START SERVER
===================================== */

app.listen(PORT, () => {

    console.log(
        `Travel Explore backend running on http://localhost:${PORT}`
    );

});
        /* =====================================
   FORGOT PASSWORD
===================================== */
app.post("/api/forgot-password", (req, res) => {

    const { email } = req.body;

    if (!email) {

        return res.status(400).json({
            success: false,
            message: "Email is required."
        });

    }

    const cleanEmail =
        email.trim().toLowerCase();

    db.get(
        "SELECT id, email FROM users WHERE email = ?",
        [cleanEmail],
        (err, user) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });

            }

            if (!user) {

                return res.status(404).json({
                    success: false,
                    message: "No account found with this email."
                });

            }

            const crypto = require("crypto");

            const resetToken =
                crypto.randomBytes(32).toString("hex");

            const expires =
                new Date(Date.now() + 15 * 60 * 1000)
                    .toISOString();

            db.run(
                `
                UPDATE users
                SET reset_token = ?,
                    reset_token_expires = ?
                WHERE id = ?
                `,
                [
                    resetToken,
                    expires,
                    user.id
                ],
                function (err) {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({
                            success: false,
                            message: "Could not create reset request."
                        });

                    }

                    /*
                     * For project testing only.
                     * In production this token should be
                     * sent through email.
                     */

                    res.json({

                        success: true,

                        message:
                            "Password reset request created.",

                        resetToken: resetToken

                    });

                }
            );

        }
    );

});
/* =====================================
   RESET PASSWORD
===================================== */

app.post("/api/reset-password", async (req, res) => {

    const {
        token,
        newPassword
    } = req.body;

    if (!token || !newPassword) {

        return res.status(400).json({
            success: false,
            message: "Token and new password are required."
        });

    }

    if (newPassword.length < 6) {

        return res.status(400).json({
            success: false,
            message:
                "Password must contain at least 6 characters."
        });

    }

    db.get(
        `
        SELECT id
        FROM users
        WHERE reset_token = ?
        AND reset_token_expires > ?
        `,
        [
            token,
            new Date().toISOString()
        ],
        async (err, user) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });

            }

            if (!user) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Invalid or expired reset token."
                });

            }

            const hashedPassword =
                await bcrypt.hash(newPassword, 10);

            db.run(
                `
                UPDATE users
                SET password = ?,
                    reset_token = NULL,
                    reset_token_expires = NULL
                WHERE id = ?
                `,
                [
                    hashedPassword,
                    user.id
                ],
                function (err) {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({
                            success: false,
                            message:
                                "Could not reset password."
                        });

                    }

                    res.json({

                        success: true,

                        message:
                            "Password reset successfully."

                    });

                }
            );

        }
    );

});
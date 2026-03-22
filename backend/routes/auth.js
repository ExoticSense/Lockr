const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../db');
const router = express.Router();

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Please provide username and password' });
        }

        // Check if user exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('id')
            .eq('username', username)
            .single();

        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password (only backend performs this hash, UI sends raw master password, which is a choice but acceptable here; in a pure zero-knowledge setup, the UI sends a 'server-bound' hash, but this meets standard practices if using TLS)
        // Wait, the UI uses the password to decrypt the vault, so the *actual* password is sent for Auth but NEVER stored.
        // Or even better, the UI can send hash(password) as the "password" for Auth, keeping the true password purely local.
        // Since instructions say: "Express handles Login/Signup ... Password Hashing: bcryptjs (Server-side)", we will hash what the client sends.
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Insert user
        const { data: newUser, error: insertError } = await supabase
            .from('users')
            .insert([{ username, password_hash }])
            .select()
            .single();

        if (insertError) {
            throw insertError;
        }

        // Generate JWT
        const payload = { user: { id: newUser.id } };
        const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '12h' });

        res.json({ token, user: { id: newUser.id, username: newUser.username } });

    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Please provide username and password' });
        }

        // Find user
        const { data: user, error: findError } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .single();

        if (!user || findError) {
            return res.status(400).json({ error: 'Invalid Credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid Credentials' });
        }

        // Generate JWT
        const payload = { user: { id: user.id } };
        const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '12h' });

        res.json({ token, user: { id: user.id, username: user.username } });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Load Routers
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vault', require('./routes/vault'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Lockr backend server running on port ${PORT}`);
});

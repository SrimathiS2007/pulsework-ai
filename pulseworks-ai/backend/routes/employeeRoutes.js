
const express = require('express');
const router = express.Router();

// Test employee route
router.get('/', (req, res) => {
    res.json({
        message: 'Employee API is working'
    });
});

module.exports = router;

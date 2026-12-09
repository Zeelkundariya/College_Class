const express = require('express');
const router = express.Router();

const {
     createNote,
     
} = require('../controllers/db.controller');


// CRUD routes
router.post('/book', book);

module.exports = router;
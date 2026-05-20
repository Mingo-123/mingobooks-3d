const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/books', userController.search);
router.get('/books/:id/read', userController.readBook);
router.get('/books/:id/reviews', userController.getReviews);
router.post('/books/review', userController.postReview);

router.post('/auth/register', userController.register);
router.post('/auth/login', userController.login);

module.exports = router;
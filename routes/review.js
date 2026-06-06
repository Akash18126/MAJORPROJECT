const express = require('express');
const router = express.Router({ mergeParams: true }); //TO ACCESS THE PARAMS FROM THE PARENT ROUTE (LISTING ROUTES), SO WE CAN ACCESS THE LISTING ID IN THE REVIEW ROUTES
const wrapAsync = require('../utils/wrapAsync');
const ExpressError = require('../utils/ExpressError');
const Review = require('../models/review');
const Listing = require('../models/listing');
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js")

const reviewController = require("../controllers/reviews.js")

// POST review ROUTE
router.post('/', isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

//delete review route
router.delete('/:reviewId', isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;
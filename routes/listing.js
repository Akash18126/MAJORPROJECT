const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync');
const Listing = require('../models/listing');
const { isLoggedIn, isOwner, validateListing, validateReview } = require('../middleware.js')
const listingController = require("../controllers/listings.js")
const multer = require('multer')
const { storage } = require("../cloudConfig.js")
const upload = multer({ storage })

router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, upload.single("listing[image]"), validateListing, wrapAsync(listingController.createListing));


//NEW ROUTE
router.get('/new', isLoggedIn, listingController.renderNewFrom);

router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, upload.single("listing[image]"), validateListing, wrapAsync(listingController.updateListing))
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

//EDIT ROUTE
router.get('/:id/edit', isLoggedIn, isOwner, wrapAsync(listingController.renderEditFrom));

module.exports = router;    //EXPORTING THE ROUTER OBJECT TO BE USED IN APP.JS
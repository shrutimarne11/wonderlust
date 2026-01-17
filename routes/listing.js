const express = require("express");
const Listing =require ("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const router = express.Router();
const {isLoggedIn , isOwner,validateListing} = require("../middleware.js");

const listingController = require("../controllers/listing.js");
const multer = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({storage});//it will automatically  stores img into cloudinary storage

router
  .route("/")
  .get( wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single('listing[image]'),
    validateListing,
    //isLoggedIn,
  
      wrapAsync(listingController.createListing)
  );
  

  //New Route
router.get("/new",isLoggedIn,(listingController.renderNewForm));

  router
  .route("/:id")
  .get( wrapAsync(listingController.showListings))
  .put(
    upload.single('listing[image]'),
    validateListing,
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.updateListing))
  .delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing));

//Edit Route
router.get("/:id/edit",
  isLoggedIn,
  isOwner,
    wrapAsync(listingController.renderEditForm));



module.exports =router;
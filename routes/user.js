const express = require("express");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const router = express.Router();
const passport = require("passport");
const {saveRedirectUser } = require("../middleware.js");

const userContollers = require("../controllers/user.js");

router
.route("/signup")
.get(userContollers.renderSignupForm)
.post( wrapAsync( userContollers.signup))

router
.route("/login")
.get(userContollers.renderLoginForm)
.post(
  saveRedirectUser,
  passport.authenticate("local",{
    failureRedirect:"/login",
    failureFlash:true,
  }),
  userContollers.login
  
)


router.get("/logout",userContollers.logout);

module.exports = router;
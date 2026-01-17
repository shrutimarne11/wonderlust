if(process.env.NODE_ENV !="production"){
    require("dotenv").config();
}
//console.log(process.env.SECRET);

const express =require("express");
const app= express();
const mongoose=require("mongoose");
const Listing =require ("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema , reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter =require("./routes/user.js");

// const MONGO_URL ="mongodb://127.0.0.1:27017/wonderlust";
const dbUrl = process.env.ATLASDB_URL;

main()
.then(()=>{
    console.log("Conected to DB");
}).catch((err)=>{
    console.log(err);
});

async function main(){
       //await mongoose.connect(MONGO_URL);
       await mongoose.connect(dbUrl);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


const store = MongoStore.create({
    mongoUrl : dbUrl,
    crypto :{
        secret: process.env.SECRET,
    },
    touchAfter : 24* 36000,
});
store.on("error",()=>{
    console.log("Error in Mongo Session Store" , err);
});
const sessionOptions = {
    store,
    secret : process.env.SECRET,
    resave : false,
    // saveUninitialized : true,
    saveUninitialized : false,
    cookie:{
        express: Date.now() +7 *24 *60 *60 *1000,// session will store cookie for 7 days 
        maxAge:7 *24 *60 *60 *1000,
        httpOnly : true// to prevent from cross cripting attack
    },
};

// app.get("/",(req,res)=>{
//     res.send("Hi I am root");
// });

app.use(session(sessionOptions));
app.use(flash());


app.use((req, res, next) => {
    res.locals.currUser = req.user;
    next();
});








app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));


passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// 🔥 THIS IS THE MISSING PART 🔥
app.use((req, res, next) => {
  res.locals.currUser = req.user;      // ✅ NOW EJS KNOWS currUser
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

app.use((req,res,next) =>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
   // console.log(req.locals.success);
    next();
});


// app.get("/demouser", async(req,res) =>{
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username:"sigma-student",
//     });

//     let registerdUser = await User.register(fakeUser,"helloworld");
//     res.send(registerdUser);
// });




// app.get("/testListing",async (req,res)=>{
//     let sampleListing = new Listing({
//         title:"My new Villa",
//         description:"By the beach",
//         price:1200,
//         location:"catlangute,Goa",
//         counrty:"India",
//     });

//     await sampleListing.save();
//     console.log("Sample was saved");
//     res.send("Successful testing");
// });


app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);

// error handling middlewarw
app.use((req, res,next)=>{
    next(new ExpressError(404,"Page Not Found!"));
});
app.use((err,req,res,next)=>{
    let{statusCode =500,message="Something went wrong"} = err;
    res.status(statusCode).render("error.ejs",{message});
   // res.status(statusCode).send(message);
    //res.send("Something went wrong");
});

app.listen(8080,()=>{
    console.log("Server is listening to port 8080");
});
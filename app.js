if (process.env.NODE_ENV != "production") {
    require('dotenv').config()
}

const express = require('express'); //TO CREATE EXPRESS APP
const app = express();  //INSIDE THIS VARIABLE WE HAVE ALL THE METHODS TO CREATE ROUTES, MIDDLEWARES, ETC
const mongoose = require("mongoose");   //TO CONNECT TO MONGODB
const path = require("path");   //TO USE EJS TEMPLATES
const methodOverride = require("method-override");  //TO USE PUT AND DELETE METHODS IN FORMS (HTML FORMS ONLY SUPPORT GET AND POST)
const ejsMate = require("ejs-mate");   //TO USE EJS LAYOUTS, PARTIALS, ETC.
const ExpressError = require("./utils/ExpressError");
const session = require("express-session");   //TO USE SESSIONS IN EXPRESS, SO WE CAN STORE USER DATA IN THE SESSION
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash");
const passport = require("passport");   //TO USE PASSPORT FOR AUTHENTICATION
const LocalStrategy = require("passport-local");   //TO USE LOCAL STRATEGY FOR AUTHENTICATION, WHICH MEANS WE WILL STORE USERNAME AND PASSWORD IN THE DATABASE, AND USE THEM FOR LOGIN
const User = require("./models/user.js");   //TO USE THE USER MODEL, SO WE CAN REGISTER AND LOGIN USERS

const listingRouter = require("./routes/listing.js");   //TO USE THE ROUTES DEFINED IN THE LISTING ROUTES FILE
const reviewRouter = require("./routes/review.js");   //TO USE THE ROUTES DEFINED IN THE REVIEW ROUTES FILE
const userRouter = require("./routes/user.js");   //TO USE THE ROUTES DEFINED IN THE USER ROUTES FILE

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";   //URL TO CONNECT TO MONGODB, THE DATABASE NAME IS "wanderlust"
const dbUrl = process.env.ATLASDB_URL;   //URL TO CONNECT TO MONGODB, THE DATABASE NAME IS "wanderlust"

main().then(() => {
    console.log("CONNECT TO DB");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");  //TO TELL EXPRESS TO USE EJS AS THE TEMPLATE ENGINE, SO WE CAN RENDER EJS FILES IN THE VIEWS FOLDER
app.set("views", path.join(__dirname, "views"));    //TO TELL EXPRESS WHERE TO FIND THE VIEWS FOLDER, SO WE CAN RENDER EJS FILES IN THE VIEWS FOLDER
app.use(express.urlencoded({ extended: true }));   //TO PARSE URL-ENCODED DATA IN THE REQUEST BODY
app.use(methodOverride("_method"));   //TO OVERRIDE HTTP METHODS (e.g., PUT, DELETE) IN FORMS, USING A QUERY PARAMETER NAMED "_method"
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));    //TO SERVE STATIC FILES (CSS, IMAGES, ETC.) FROM THE PUBLIC FOLDER

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 30 * 60
});

store.on("error", function (e) {
    console.log("SESSION STORE ERROR", e);
});

const sessionOptions = {
    store: store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,   //EXPIRES IN 7 DAYS
        maxAge: 1000 * 60 * 60 * 24 * 7    //MAX AGE OF THE COOKIE IS 7 DAYS
    }
};


app.use(session(sessionOptions));   //TO USE SESSIONS IN EXPRESS, SO WE CAN STORE USER DATA IN THE SESSION
app.use(flash());    //TO USE FLASH MESSAGES IN EXPRESS, SO WE CAN SHOW SUCCESS AND ERROR MESSAGES TO THE USER

app.use(passport.initialize());   //TO INITIALIZE PASSPORT, SO WE CAN USE IT FOR AUTHENTICATION
app.use(passport.session());  //TO USE PASSPORT SESSIONS, SO WE CAN STORE USER DATA IN THE SESSION
passport.use(new LocalStrategy(User.authenticate()));   //TO USE LOCAL STRATEGY FOR AUTHENTICATION, WHICH MEANS WE WILL STORE USERNAME AND PASSWORD IN THE DATABASE, AND USE THEM FOR LOGIN

passport.serializeUser(User.serializeUser());   //TO SERIALIZE THE USER, SO WE CAN STORE THE USER ID IN THE SESSION
passport.deserializeUser(User.deserializeUser());   //TO DESERIALIZE THE USER, SO WE CAN GET THE USER DATA FROM THE SESSION USING THE USER ID

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next(); //next ko call karna zaruri hai, warna ye middleware ke baad ke routes ko execute nahi karega, aur humare routes kaam nahi karenge
})

// app.get('/', (req, res) => {
//     res.send("HI, I AM ROOT");
// });

app.use("/listings", listingRouter);   //TO TELL EXPRESS TO USE THE LISTING ROUTES FOR ANY ROUTE THAT STARTS WITH "/listings", SO WE CAN ACCESS THE ROUTES DEFINED IN THE LISTING ROUTES FILE
app.use("/listings/:id/reviews", reviewRouter);   //ESKA MATLAB KI JO BHI ROUTE "/listings/:id/reviews" SE START HOGA, USKE LIYE REVIEW ROUTES USE KAREGA, SO WE CAN ACCESS THE ROUTES DEFINED IN THE REVIEW ROUTES FILE
app.use("/", userRouter); //EDHAR / KA MATLAB KI JO BHI ROUTE "/" SE START HOGA, USKE LIYE USER ROUTES USE KAREGA, SO WE CAN ACCESS THE ROUTES DEFINED IN THE USER ROUTES FILE

// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-studnet"
//     })
//     let registeredUser = await User.register(fakeUser, "helloworld");   //TO REGISTER A NEW USER, THE FIRST ARGUMENT IS THE USER OBJECT, AND THE SECOND ARGUMENT IS THE PASSWORD
//     res.send(registeredUser);
// });

app.all(/.*/, (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { message });
    // res.status(statusCode).send(message);
});

app.listen(8080, () => {
    console.log("SERVER IS LISTENING ON PORT 8080");
});
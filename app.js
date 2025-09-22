require('dotenv').config(); // Load environment variables from .env
const express = require('express');
const app = express();

const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);

const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const multer = require('multer');

const customerRouter = require('./routes/customerRouter');
const { hostRouter } = require('./routes/hostRouter');
const { authRouter } = require('./routes/authRouter');

const { errorPage } = require('./controllers/error-controller');

// ------------------ MONGODB ------------------
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/your-db-name';

const store = new MongoDBStore({
  uri: MONGODB_URI,
  collection: 'sessions'
});

// ------------------ APP CONFIG ------------------
app.set('view engine', 'ejs');
app.set('views', 'views');

app.use(bodyParser.urlencoded({ extended: true }));
// app.use(multer({ storage: imageStorage, fileFilter: imageFilter }).single("photo"));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/host/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/home-details/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'default-secret',
  resave: false,
  saveUninitialized: true,
  store: store
}));

app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn || false;
  req.user = req.session.user || false;
  next();
});

// ------------------ ROUTES ------------------
app.use(customerRouter);
app.use(authRouter);
app.use('/host', hostRouter);

// Protect host routes
app.use((req, res, next) => {
  if (!req.isLoggedIn) {
    return res.redirect('/login');
  }
  next();
});

// 404 / Error page
app.use(errorPage);

// ------------------ CONNECT TO MONGODB & START SERVER ------------------
const PORT = process.env.PORT || 3001;

mongoose.connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log("Mongoose connected");
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });

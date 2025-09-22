const Home = require('../models/home-class');
const User = require('../models/user-class');
const path = require('path');

exports.getHomePage = (req, res) => {

    Home.find().then(registeredHomes => {
        const topRatedHomes = registeredHomes.sort((a, b) => b.rating - a.rating).slice(0, 8);
        res.render('customer/customer-home-page', {
            registeredHomes: topRatedHomes,
            pageTitle: 'MySpace',
            isLoggedIn: req.isLoggedIn,
            user: req.user
        });
    });
};

exports.getHomeList = (req, res) => {
    Home.find().then(registeredHomes => {
        res.render('customer/customer-home-list', {
            registeredHomes : registeredHomes,
            pageTitle: 'Featured Homes',
            isLoggedIn: req.isLoggedIn,
            user: req.user
        });
    });
};

exports.getHomeDetails = (req, res) => {
    const homeId = req.params._id;

    Home.findById(homeId).then(home => {
        res.render('customer/customer-home-detail', {
            home: home,
            pageTitle: 'Home Details',
            isLoggedIn: req.isLoggedIn,
            user: req.user
        });
    });
};


exports.getFavouriteList = async (req, res) => {
  try {
    const userId = req.user._id;

    // Populate the favourites with full home details
    const user = await User.findById(userId).populate('favourites');

    res.render('customer/customer-favourite-list', {
      favouriteHomes: user.favourites || [],
      pageTitle: 'Favourites',
      isLoggedIn: req.isLoggedIn,
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
};

// Add to favourites
exports.postFavouriteList = async (req, res) => {
  try {
    const homeId = req.body._id;
    const userId = req.user._id;

    // Add only if not already added
    await User.findByIdAndUpdate(userId, {
      $addToSet: { favourites: homeId }
    });

    res.redirect('/favourite-list');
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
};

// Remove from favourites
exports.getRemoveFavourite = async (req, res) => {
  try {
    const homeId = req.params._id;
    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, {
      $pull: { favourites: homeId }
    });

    res.redirect('/favourite-list');
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
};

exports.getBookings = async (req, res) => {
    if (!req.user) return res.redirect('/login');

    const user = await User.findById(req.user._id)
        .populate('bookings.home');

    res.render('customer/customer-past-bookings', {
        pageTitle: 'My Bookings',
        isLoggedIn: req.isLoggedIn,
        user: user
    });
};

exports.getRemoveBooking = async (req,res) => {
  const bookingId = req.params._id; // must be subdocument _id
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) return res.redirect("/login");

    // Find index of the booking to remove
    const index = user.bookings.findIndex(b => b._id.toString() === bookingId);
    if (index === -1) {
      console.log("Booking not found");
      return res.redirect("/my-bookings");
    }

    // Remove the booking
    user.bookings.splice(index, 1);
    await user.save();

    res.redirect("/my-bookings");
}

exports.getBookNow = async (req, res) =>{
    const homeId = req.params._id;
    const home = await Home.findById(homeId);
    if (!home) {
      return res.status(404).render("errors/404", { pageTitle: "Home Not Found" });
    }

    res.render("customer/customer-book-now", {
      pageTitle: "Book Now",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
      home: home
    });
};

exports.postBookNow = async (req, res) => {
  try {
    const homeId = req.params._id;
    const { checkIn, checkOut, guests } = req.body;

    if (!req.user) return res.redirect("/login");

    // Validate required fields
    if (!checkIn || !checkOut || !guests) {
      return res.status(400).send("All booking fields are required");
    }

    const home = await Home.findById(homeId);
    if (!home) return res.status(404).send("Home not found");

    const booking = {
      home: home._id,
      startDate: new Date(checkIn),
      endDate: new Date(checkOut),
      guests: Number(guests) || 1, // fallback to 1 if invalid
      createdAt: new Date()
    };

    const user = await User.findById(req.user._id);
    user.bookings.push(booking);
    await user.save();

    res.redirect("/my-bookings");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
};




exports.getHomeRules = async (req,res) => {
  if(!req.session.isLoggedIn){
    return res.redirect('auth/login-page');
  }
  else{
    const _id = req.params._id;

    try {
    const home = await Home.findById(_id);
    if (!home || !home.rules) {
      return res.status(404).send("Rules PDF not found");
    }

    const filePath = path.join(__dirname, '..', home.rules); // full path
    const fileName = `${home.name}-Rules.pdf`;

    res.download(filePath, fileName); // downloads the actual file
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
  }
}


exports.postFilteredHomes = (req,res) =>{
  const location = req.body.location;

  Home.find({ location: { $regex: new RegExp('^' + location + '$', 'i') } })
    .then(registeredHomes => {
      res.render('customer/customer-home-list', {
        registeredHomes: registeredHomes,
        pageTitle: 'Featured Homes',
        isLoggedIn: req.isLoggedIn,
        user: req.user,
        location: req.body.location // keep original input for display
      });
    })
}
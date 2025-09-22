const Home = require("../models/home-class"); // Mongoose model
const fs = require('fs');
const path = require("path");
const upload = require('../configuration/multer-host-router');
const User = require('../models/user-class');

// Render add home form
exports.getAddHome = (req, res) => {
  res.render("host/host-add-home", {
    pageTitle: "Register Home",
    isLoggedIn: req.isLoggedIn,
    user: req.user,
    errorMessage : ''
  });
};

const uploadFiles = (req, res) => {
  return new Promise((resolve, reject) => {
    upload.fields([
      { name: "photo", maxCount: 5 },
      { name: "rules", maxCount: 1 }
    ])(req, res, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};


exports.postAddHome = async (req, res) => {
  try {
    await uploadFiles(req, res);

    const { name, location, price, rating, description } = req.body;
    const existingHome = await Home.findOne({ 
      name, location, _id: { $in: req.user.addedHomes } 
    });
    if (existingHome) {
      return res.render("host/host-add-home", {
        pageTitle: "Register Home",
        isLoggedIn: req.isLoggedIn,
        user: req.user,
        errorMessage: "You already added this home!",
      });
    }

    const home = new Home({
      name,
      location,
      price,
      rating,
      photo: req.files.photo ? req.files.photo.map(f => f.path) : [],
      rules: req.files.rules ? req.files.rules[0].path : null,
      description,
    });

    const savedHome = await home.save();

    await User.findByIdAndUpdate(req.user._id, {
      $push: { addedHomes: savedHome._id }
    });

    res.redirect("/host/home-added");

  } catch (error) {
    console.error("Error adding home:", error.message);
    res.render("host/host-add-home", {
      pageTitle: "Register Home",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
      errorMessage: error.message,
    });
  }
};


// Success page after adding home
exports.getHomeAdded = (req, res) => {
  res.render("host/host-home-added", {
    pageTitle: "Home Registered!",
    isLoggedIn: req.isLoggedIn,
    user: req.user,
  });
};

// Render edit form for a specific home
exports.getEditHome = (req, res) => {
  const homeId = req.params._id;

  Home.findById(homeId).then((home) => {
    if (!home) {
      return res
        .status(404)
        .render("errors/404", { pageTitle: "Home Not Found" });
    }
    res.render("host/host-edit-home", {
      pageTitle: "Edit Home",
      home: home,
      isLoggedIn: req.isLoggedIn,
      user: req.user,
      errorMessage : ''
    });
  });
};

// Handle edit submission

exports.postEditHome = async (req, res) => {
  try {
    await uploadFiles(req, res);

    const { _id, name, location, price, rating, description } = req.body;

    const home = await Home.findById(_id);
    if (!home) {
      return res.status(404).send("Home not found");
    }

    const updateData = { name, location, price, rating, description };

    // Handle photo updates
    if (req.files?.photo?.length) {
      if (home.photo?.length) {
        home.photo.forEach((photoPath) => {
          fs.unlink(path.join(__dirname, "..", photoPath), (err) => {
            if (err) console.log("Error deleting old photo:", err);
          });
        });
      }
      updateData.photo = req.files.photo.map(f => f.path);
    }

    // Handle rules PDF update
    if (req.files?.rules?.length) {
      if (home.rules) {
        fs.unlink(path.join(__dirname, "..", home.rules), (err) => {
          if (err) console.log("Error deleting old rules PDF:", err);
        });
      }
      updateData.rules = req.files.rules[0].path;
    }

    await Home.findByIdAndUpdate(_id, updateData, { new: true });

    res.redirect("/host/home-updated");
  } catch (err) {
    console.error("Error editing home:", err);
    res.render("host/host-edit-home", {
      pageTitle: "Edit Home",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
      errorMessage: err.message,
    });
  }
};



// Success page after editing
exports.getHomeRegistered = (req, res) => {
  console.log('Hello there');
  res.render("host/host-home-edited", {
    pageTitle: "Home Registered",
    isLoggedIn: req.isLoggedIn,
    user: req.user,
  });
};

exports.getHomeList = async (req, res) => {
    const user = await User.findById(req.user._id).populate('addedHomes');
    const registeredHomes = user.addedHomes; // populated array of Home documents

    res.render("host/host-home-list", {
      pageTitle: "Registered Homes",
      registeredHomes,
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });

};


exports.getDeleteHome = async (req, res) => {
  const homeId = req.params._id;

    const home = await Home.findById(homeId);
    if (!home) return res.status(404).send("Home not found");

    if (home.photo?.length) {
      home.photo.forEach(p =>
        fs.unlink(path.join(__dirname, "..", p), (err) => {
          if (err) console.log("Error deleting photo:", err);
        })
      );
    }

    // Delete rules PDF
    if (home.rules) {
      fs.unlink(path.join(__dirname, "..", home.rules), (err) => {
        if (err) console.log("Error deleting rules PDF:", err);
      });
    }

    // Delete home and remove from user's addedHomes
    await Home.findByIdAndDelete(homeId);
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { addedHomes: homeId }
    });

    res.redirect("/host/home-list");
};

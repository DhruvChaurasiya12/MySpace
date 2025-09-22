const { check } = require("express-validator");
const { validationResult } = require("express-validator");
const bcrypt = require('bcryptjs')
const User = require('../models/user-class');
const upload = require('../configuration/multer-profile');

exports.getLogin = (req, res) => {
    res.render('auth/login-page', {
        pageTitle: 'Login',
        isLoggedIn: req.isLoggedIn,
        errorMessage: '',
        oldInput: {
            email: "",
        },
        user : {}
    });
};

exports.postLogin = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({email});
    if(!user){
        return res.status(422).render('auth/login-page', {
            pageTitle: 'Login',
            isLoggedIn: false,
            errorMessage: 'User does not exists.',
            oldInput: {
                email: email,
            }
        });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
        return res.status(422).render('auth/login-page', {
            pageTitle: 'Login',
            isLoggedIn: false,
            errorMessage: 'Password is incorrect.',
            oldInput: {
                email: email,
            }
        });
    }

    else{
        req.session.isLoggedIn = true;
        req.session.user = user;
        await req.session.save();
        res.render('auth/login-successful',{
            pageTitle: 'Login',
            isLoggedIn: req.isLoggedIn,
            user: req.user
        });
    }
};

exports.postLogout = (req, res) => {
    req.session.isLoggedIn = false;

    req.session.destroy(()=>{
        res.render('auth/logging-out',{
            pageTitle: 'Login',
            isLoggedIn: req.isLoggedIn,
            user: {}
        });
    });
}

exports.getSignUp = (req, res) => {
    res.render('auth/sign-up-page', {
        pageTitle: 'Sign Up',
        isLoggedIn: req.isLoggedIn,
        errorMessages: [],
        oldInput: {
            fName: "",
            lName: "",
            email: "",
            password: "",
            userType: "",
            terms: "",
        }
    });
}

exports.postSignUp = [
    
    check('fName')
        .notEmpty()
        .withMessage('First name is required')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters long')
        .matches(/^[A-Za-z]+$/)
        .withMessage('First name must contain only alphabetic characters'),

    check('lName')
        .notEmpty()
        .withMessage('Last name is required')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters long')
        .matches(/^[A-Za-z]+$/)
        .withMessage('Last name must contain only alphabetic characters'),

    check('email')
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please enter a valid email address')
        .normalizeEmail({ gmail_remove_dots: false, gmail_remove_subaddress: false, gmail_convert_googlemaildotcom: false }),
        
    check('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .matches(/[a-z]/)
        .withMessage('Password must contain at least one lowercase letter')
        .matches(/[A-Z]/)
        .withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number')
        .matches(/[\W_]/)
        .withMessage('Password must contain at least one special character'),

    check('confirm-pass')
        .notEmpty()
        .withMessage('Please confirm your password')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Passwords do not match'), 

    check('userType')
        .notEmpty()
        .withMessage('User type is required')
        .isIn(['host', 'guest'])
        .withMessage('Invalid user type'),

    check('terms')
        .equals('on')
        .withMessage('You must accept the terms and conditions'),

    (req, res) => {

        const {fName, lName, email, password, userType} = req.body;
        
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).render('auth/sign-up-page', {
                pageTitle: 'Sign Up',
                isLoggedIn: false,
                errorMessages: errors.array().map(err => err.msg),
                oldInput: {
                    fName: fName,
                    lName: lName,
                    password: password,
                    email: email,
                    userType: userType,
                }
            });
        }
        else{
            bcrypt.hash(password, 12).then(hashedPassword =>{

                const newUser = new User({fName, lName, email, password : hashedPassword, userType});
                newUser.save().then(()=>{
                    res.redirect('./login');
                })
                .catch(err =>{
                    return res.status(422).render('auth/sign-up-page', {
                    pageTitle: 'Sign Up',
                    isLoggedIn: false,
                    errorMessages: [err.message],
                    oldInput: {
                        fName: fName,
                        lName: lName,
                        email: email,
                        userType: userType,
                        }
                    });
                })
            })
        }
    }
]

exports.getProfile = (req, res) => {
  if (!req.user) {
    return res.redirect('/login');
  }
  res.render('auth/profile', {
    pageTitle: 'My Profile',
    isLoggedIn: req.isLoggedIn,
    user: req.user
  });
};

exports.postProfilePhoto = (req, res) => {
  upload.single("profilePhoto")(req, res, async function (err) {
    if (err) {
      console.error("Multer Error:", err.message);
      return res.redirect("/profile");
    }

      if (!req.session.user) return res.redirect("/login");
      if (!req.file) return res.redirect("/profile");

      const user = await User.findById(req.session.user._id);
      if (!user) return res.redirect("/login");

      user.profilePhoto = req.file.path;
      await user.save();

      req.session.user = user;

      res.redirect("/profile");
  });
};

const express = require('express');
const customerRouter = express.Router();

const customerController = require('../controllers/customer-controller');

customerRouter.get('/', customerController.getHomePage);

customerRouter.get('/home-list', customerController.getHomeList);
customerRouter.get('/home-details/:_id', customerController.getHomeDetails);
customerRouter.get('/favourite-list', customerController.getFavouriteList);
customerRouter.post('/favourite-list/', customerController.postFavouriteList);
customerRouter.get('/remove-favourite/:_id', customerController.getRemoveFavourite);
customerRouter.get('/my-bookings', customerController.getBookings);
customerRouter.get('/remove-booking/:_id', customerController.getRemoveBooking);
customerRouter.get('/book-now/:_id', customerController.getBookNow);
customerRouter.post('/book-now/:_id', customerController.postBookNow);
customerRouter.get('/rules/:_id', customerController.getHomeRules);
customerRouter.post('/location', customerController.postFilteredHomes);



module.exports = customerRouter;
const express = require('express');
const storeRouter = express.Router();
const storeController = require('../controllers/storeController');

storeRouter.get("/home-list", storeController.getHome );
storeRouter.get("/", storeController.getIndex );
storeRouter.get("/bookings", storeController.getBookings );
storeRouter.get("/favourites", storeController.getFavouriteList );
storeRouter.get("/home-details/:homeId", storeController.gethomeDetails );
storeRouter.post("/favourites", storeController.postAddToFavourites);
storeRouter.post("/delete-favourite/:homeId", storeController.postDeleteFavourite);
storeRouter.get("/booking/:homeId", storeController.getBooking);
storeRouter.post("/booking", storeController.postBooking);

module.exports = storeRouter;
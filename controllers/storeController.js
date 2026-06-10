const Home = require('../models/homeModel');
const User = require('../models/userModel');

exports.getHome = (req,res,next) => {
    console.log("started")
    Home.find().then(registeredHomes => {
        res.render('store/homeList', {registeredHomes : registeredHomes , title: 'Home-List', isLoggedIn: req.isLoggedIn, user: req.session.user});
    })
}

exports.getIndex = (req,res,next) => {
    Home.find().then(registeredHomes => {
        console.log('Session data:', req.session);
        res.render('store/index', {registeredHomes : registeredHomes , title: 'HotelHub', isLoggedIn: req.isLoggedIn, user: req.session.user});
    })
}

exports.getBookings = async (req,res,next) => {
    const userId = req.session.user._id;
    const user = await User.findById(userId).populate('bookings.homeId');
    console.log('here are booked', user);
    res.render('store/bookings', {
        title: 'Your Bookings',
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
        bookings: user.bookings,
    });
}

exports.getFavouriteList = async(req,res,next) => {
    const userId = req.session.user._id
    const user = await User.findById(userId).populate('favourites');
    console.log('User favourites:', user);
    res.render('store/favouriteList', { 
          favouriteHomes: user.favourites ,
          title: 'favourite List', 
          isLoggedIn: req.isLoggedIn, 
          user: req.session.user
        });
}

exports.postDeleteFavourite = async (req,res,next) => {
    const homeId = req.params.homeId;
    const userId = req.session.user._id;
    const user = await User.findById(userId)
    if(user.favourites.includes(homeId)){
        user.favourites.pull(homeId);
        await user.save();
    }
    res.redirect('/favourites');
}

exports.postAddToFavourites = async (req,res,next) => {
    const homeId =  req.body.id;
    const userId = req.session.user._id;
    const user = await User.findById(userId);
    if(!user.favourites.includes(homeId)){
        user.favourites.push(homeId);
        await user.save();
    }
    res.redirect('/favourites');  
}

exports.gethomeDetails = (req,res,next) => {
    const homeId = req.params.homeId;
    console.log('homeId:', homeId);
    Home.findById(homeId).then( home => {
        console.log('Home details found:', home);
        res.render('store/homeDetails', {title: 'Home' , home: home, isLoggedIn: req.isLoggedIn, user: req.session.user});
    });
}

exports.getBooking = (req,res,next) => {
    const homeId = req.params.homeId;
    Home.findById(homeId).then( home => {
        res.render('store/booking', {title: 'Booking', home: home, isLoggedIn: req.isLoggedIn, user: req.session.user});
    });
}

exports.postBooking = async (req,res,next) => {
    const { checkin, guests, nights, homeId } = req.body;
    console.log('Booking details:', {  checkin, guests, nights });
    const userId = req.session.user._id;
    const user = await User.findById(userId);
    
    user.bookings.push(req.body);
    await user.save();
    
    console.log('Updated user bookings:', user.bookings);

    res.render('store/booked', {title: 'Your Bookings', isLoggedIn: req.isLoggedIn, user: req.session.user});
}



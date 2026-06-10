const Home = require('../models/homeModel');
const User = require('../models/userModel');
const fs  = require('fs')

exports.getAddHome = (req,res,next) => {
    console.log("/ contact us form", req.url, req.method)
    res.render('host/editHome', {title: 'Add Home', editing: false, isLoggedIn: req.isLoggedIn, user: req.session.user});
}

exports.getEditHome = (req,res,next) => {
    const homeId = req.params.homeId;
    const editing = req.query.editing === 'true';
    console.log('editing', editing)
    Home.findById(homeId).then(home =>{
        if(!home){
            console.log('home not found')
            res.redirect('/host/host-home-list')
        }else{
            console.log('home found', home)
             res.render('host/editHome', {title: 'Edit Home' ,home: home,  editing: editing, isLoggedIn: req.isLoggedIn, user: req.session.user});
        }
    })
}

exports.postDeleteHome = (req,res,next) => {
    const homeId = req.params.homeId;
    Home.findByIdAndDelete(homeId).then(() => {
        res.redirect('/host/host-home-list');
    }).catch( error => {
        if(error){
            console.log('Error deleting home', error);
        }
        
    })

    
}

exports.postAddHome = async(req,res,next) => {
    const userId = req.session.user._id;
    const user = await User.findById(userId);
    const { houseName, price, location, rating,  description } = req.body;
    console.log(req.file)
    if(!req.file){
        return res.status(422).redirect('/host/add-home')
    }
    const photo = req.file.path
    console.log('photo path', photo)

    const home = new Home({houseName, price, location, rating, photo, description});

    await home.save();
    user.hostHomes.push(home);
    await user.save();
    res.redirect('/host/host-home-list');
}

exports.postEditHome = (req,res,next) => {
    const { _id, houseName, price, location, rating, photo, description } = req.body;
    console.log('home id', _id)
    Home.findById(_id).then((home) =>{
        home.houseName = houseName;
        home.price = price;
        home.location = location;
        home.rating = rating;
        home.description = description;

        if(req.file){
            fs.unlink(home.photo, (err) => {
                if(err){
                    console.log('Error deleting old photo', err);   
                }
            });
            home.photo = req.file.path
        }

        home.save().then(() =>{
        console.log('Home updated')
        res.redirect('/host/host-home-list');
    })
    }).catch(error =>{
        console.log('Error updating home', error);
        res.redirect('/host/host-home-list');
    })
    
}

exports.getHostHomeList = async (req,res,next) => {
    const userId = req.session.user._id;
    const user = await User.findById(userId).populate('hostHomes');
    console.log('User host homes:', user.hostHomes);
    res.render('host/hostHomeList', {
        registeredHomes : user.hostHomes ,
        title: 'Host Home List', 
        isLoggedIn: req.isLoggedIn, 
        user: req.session.user
    })
}




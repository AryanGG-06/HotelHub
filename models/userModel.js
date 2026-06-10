const moongoose = require('mongoose');

const userSchema = moongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required']
    },
    
    lastName: {
        type: String,  
    },

    email: {
        type: String,
        required: [true, 'Email is required']
    },

    password: {
        type: String,
        required: [true, 'Password is required']
    },

    userType: {
        type: String,
        enum: ['guest', 'host'],
        default: 'guest'
    },

    favourites: [{
        type: moongoose.Schema.Types.ObjectId,
        ref: 'Home'
    }],

    hostHomes: [{
        type: moongoose.Schema.Types.ObjectId,
        ref: 'Home'
    }],

    bookings: [{
        homeId: { type: moongoose.Schema.Types.ObjectId, ref: 'Home' },
        checkin: Date,
        guests: Number,
        nights: Number,
    }],
})

module.exports = moongoose.model('User', userSchema)
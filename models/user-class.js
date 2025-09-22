const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    fName : {type: String, required : [true, 'First name is required']},
    lName : {type: String},
    email : {type: String, required: [true, 'Email is required'], unique: true},
    password : {type: String, required: [true, 'Password is required'],},
    userType : {type: String, default: 'guest'},
    favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Home' }],
    addedHomes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Home' }],
    profilePhoto : {type: String, default: ''},
    bookings : [{
        home: { type: mongoose.Schema.Types.ObjectId, ref: 'Home', required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        guests: { type: Number, required: true },
        createdAt: { type: Date, default: Date.now }
    }]
})

module.exports = mongoose.model('User', userSchema);
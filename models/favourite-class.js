const Home = require("../models/home-class");   // adjust path if needed

const mongoose = require('mongoose');

const favouriteSchema = mongoose.Schema({
    homeId : {type:String, required: true}        
});

const favouriteItem = mongoose.model('favouriteItem', favouriteSchema);

module.exports = class Favourite {

    


    // ✅ Fetch all favourites
    static fetchAllFavourites() {
        return favouriteItem.find().then(homeId =>{
            return favouriteItem.find()
                .then(favourites => {
                    let homes = [];
                    let chain = Promise.resolve();

                    favourites.forEach(fav => {
                        chain = chain.then(() => {
                            return Home.findById(fav.homeId).then(home => {
                                if (home) homes.push(home);
                            });
                        });
                    });

                    return chain.then(() => homes);
                })
        })
    }

    static markFavourite(homeId) {
        const fav = new favouriteItem({homeId});
        return fav.save().then(()=>{
            this.fetchAllFavourites();
        })
    }

    static unmarkFavourite(homeId) {
        return favouriteItem.deleteOne({homeId}).then(()=>{
            return this.fetchAllFavourites();
        })
    }
}

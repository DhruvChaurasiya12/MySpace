const mongoose = require("mongoose");

const homeSchema = mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  rating: { type: Number, required: true },
  photo: [{ type: String, required: true }],
  rules: { type: String, required: true },
  description: { type: String, required: true },
});

module.exports = mongoose.model("Home", homeSchema);

// module.exports = class Home {
//
//     save(){
//         const db = getDb();
//         return db.collection('homes').insertOne(this).then((result) => {
//             console.log("Home added");
//         });
//     }

//     static fetchAllHomes() {

//         const db = getDb();
//         return db.collection('homes').find().toArray().then((homes) => {
//             return homes;
//         });
//     }

//     static fetchHomeById(homeId) {

//         const db = getDb();
//         return db.collection('homes').find({_id: new ObjectId(String(homeId))}).next().then((home) => {
//             return home;
//         });
//     }

//     static updateHome(updatedHome) {

//         console.log("this is the id :" , updatedHome._id);
//         const { _id, ...homeData } = updatedHome;

//         const db = getDb();
//         return db.collection('homes').updateOne({_id: new ObjectId(String(_id)) }, {$set: homeData}).then(result => {
//             console.log("Home updated");
//         });
//     }

//     static deleteHomeById(homeId) {

//         const db = getDb();
//         return db.collection('homes').deleteOne({_id: new ObjectId(String(homeId))});
//     }
// }

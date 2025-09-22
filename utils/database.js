const mongoDB = require('mongodb');
const MongoClient = mongoDB.MongoClient;

const mongo_URL = "mongodb+srv://wwwdhruvchaurasiya12345:dhruv12345@airbnb.9d4y9cz.mongodb.net/?retryWrites=true&w=majority&appName=AirBnb";

let _db;

const connectMongo = (callback) => {
    MongoClient.connect(mongo_URL).then((client) => {
        _db = client.db("AirBnb");
        callback(client);
    }).catch((error) => {
        console.error("Error connecting to MongoDB:", error);
    });
}

const getDb = () => {
    if (!_db) {
        throw Error("Database not initialized");
    }
    return _db;
}

// exports.getDb = getDb;
// exports.connectMongo = connectMongo;
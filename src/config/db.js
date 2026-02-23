const mongoose = require('mongoose');

function connectDB() {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("DB connected successfully!");
        }).catch((err) => {
            console.log(err,"Error connecting Db!");
            process.exit(1);
    })
}
module.exports = connectDB;
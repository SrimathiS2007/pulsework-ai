
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log('MongoDB Connected Successfully');

    } catch (error) {
        console.log('MongoDB Connection Error:');
        console.dir(error, { depth: 8 });
    }
};

module.exports = connectDB;

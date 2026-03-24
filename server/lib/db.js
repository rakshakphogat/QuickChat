import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => {
            console.log('Database connected successfully.');
        })
        await mongoose.connect(`${process.env.MONGODB_URI}/Chat-app`);
    } catch (error) {
        console.error('Error connecting to database:', error);
    }
}
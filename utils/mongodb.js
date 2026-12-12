import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();
 export const ConnectMongoDb = async() =>{
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDb Connect Suc")    
    } 
    catch (error) {
        console.log("MongoDB Connection Failed:", error.message);
    }
 }
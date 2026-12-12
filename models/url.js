import mongoose from "mongoose";

const URlSchema = new mongoose.Schema({
     shortId:{
        type:String,
        required: true,
        unique: true,
     },
     longUrl:{
        type:String,
        required: true,
     },
});

export const URLs = mongoose.model("urls",URlSchema);
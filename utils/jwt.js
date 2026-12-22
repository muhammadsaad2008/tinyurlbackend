import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const signJWT = (payload)=>{
      try{
        const token = jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:"24h"});
        return token;
      }
      catch(err){
        console.log(err)
            console.log("Error signing JWT:");
      }
};

export const verifyJWT =(token)=>{
    try{
        const decode= jwt.verify(token,process.env.JWT_SECRET);
        return decode;
    }
    catch(err){
        return false;
    }
};
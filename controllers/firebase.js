import "dotenv/config";
import {randomUUID} from "node:crypto";
import {initializeApp} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
import User from "../models/user.js";
import {signJWT} from "../utils/jwt.js";
import {hashPassword} from "../utils/bcrypt.js";

initializeApp({projectId:process.env.FIREBASE_PROJECT_ID});

export const firebaseLogin = async(req,res)=>{
    try{
        const { uid } = await getAuth().verifyIdToken(req.body.idToken);
        const username =`firebase:${uid}`;
        const user = (await User.findOne({username})) || await User.create({username,password: await hashPassword(randomUUID())});
        res.json({token:signJWT({username,id:user._id})});
    }
    catch(err){
        res.status(401).json({error:"Social Login failed"});
    }
};
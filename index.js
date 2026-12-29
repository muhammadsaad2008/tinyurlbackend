import express from "express";
import cors from "cors";
import dotenv from "dotenv"
import { ConnectMongoDb } from "./utils/mongodb.js";
import URLRoutes from"./routes/urls.js"
import{ signJWT, verifyJWT } from "./utils/jwt.js";
import UserRoutes from"./routes/user.js"
import { connectRedis } from "./utils/redis.js";

import dns from "node:dns/promises";
dns.setServers(["1.1.1.1","8.8.8.8"]);

dotenv.config();

const app = express();

app.set("trust proxy", true); // Enable trust proxy to get the correct protocol (http or https) when behind a reverse proxy

app.use(cors());
app.use(express.json());

ConnectMongoDb();
connectRedis();

app.use("/",URLRoutes);
app.use("/user", UserRoutes);

app.listen(5050, ()=>{
    console.log("I am working on PORT 5050");
    
});
// const token = signJWT({
//     name:"Rana Saad",
//     id:"123456",
// })

// console.log("Generated Token:",token);

// console.log(verifyJWT(token));
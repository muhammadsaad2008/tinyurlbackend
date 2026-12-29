import express from "express";
import {createUser, loginUser} from "../controllers/user.js";
import {firebaseLogin} from "../controllers/firebase.js";

const router = express.Router();

router.post("/login", loginUser);
router.post("/createuser", createUser);
router.post("/firebase-Login", firebaseLogin);

export default router;
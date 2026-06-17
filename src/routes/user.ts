import express from "express";

import * as UserController from "../controllers/user";
import authenticateToken from "../middlewares/auth";

const router = express.Router();

//register user
router.post("/register", UserController.Register);

//login user
router.post("/login", UserController.Login);

//fetch all the current user
router.get("/explore", UserController.GetAllUsers);

//get user by ID
router.get("/:id", UserController.GetUser);

//follow user
router.get("/:id/follow", authenticateToken, UserController.FollowUser);

//unfollow user
router.get("/:id/unfollow", authenticateToken, UserController.UnfollowUser);

//set avatar
router.post("/avatar", authenticateToken, UserController.SetAvatar);

//set introduction
router.post("/introduction", authenticateToken, UserController.SetIntroduction);

export default router;

import express, { Request, Response, NextFunction } from "express";
import Post from "../models/Post";

import authenticateToken from "../middlewares/auth";
import User from "../models/User";

const router = express.Router();

//create post
router.post(
  "/create",
  authenticateToken,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = new Post({
        user: req.user._id,
        title: req.body.title,
        content: req.body.content,
      });

      const newPost = await post.save();
      res
        .status(201)
        .json({ status: "post created successfully", data: newPost });
    } catch (err) {
      next(err);
    }
  },
);

//get posts
router.get("/", authenticateToken, async (req: Request, res: Response) => {
  try {
    const currentUser = await User.findById(req.user._id);
    if (!currentUser)
      return res.status(404).json({ message: "User not found" });
    const posts = await Post.find({
      $or: [
        { user: currentUser._id },
        { user: { $in: currentUser.followers } },
        { user: { $in: currentUser.following } },
      ],
    })
      .populate("user", ["username", "email"])
      .populate("upVotes", "username")
      .populate("downVotes", "username")
      .populate("comments.user", "username")
      .sort({ createdAt: -1 });
    res.status(201).json(posts);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

//upvote post
router.get(
  "/:postId/upvote",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const post = await Post.findById(req.params.postId);
      if (!post) return res.status(404).json({ message: "post not found" });
      if (
        !post.upVotes.includes(req.user._id) &&
        !post.downVotes.includes(req.user._id)
      ) {
        post.upVotes.push(req.user._id);
        await post.save();
        res.status(200).json({ message: "Upvoted successfully" });
      } else {
        res.status(404).json({ message: "You've already estimated the post" });
      }
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },
);

//downvote post
router.get(
  "/:postId/downvote",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const post = await Post.findById(req.params.postId);
      if (!post) return res.status(404).json({ message: "post not found" });
      if (
        !post.upVotes.includes(req.user._id) &&
        !post.downVotes.includes(req.user._id)
      ) {
        post.downVotes.push(req.user._id);
        await post.save();
        res.status(200).json({ message: "Downvoted successfully" });
      } else {
        res.status(404).json({ message: "You've already estimated the post" });
      }
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },
);

//add comment to post
router.post(
  "/:postId/comment",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const post = await Post.findById(req.params.postId);
      if (!post) return res.status(404).json({ message: "post not found" });

      const comment = {
        user: req.user._id,
        content: req.body.content,
      };

      post.comments.push(comment);
      await post.save();
      res.status(200).json({ message: "comment added successfully" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },
);

export default router;

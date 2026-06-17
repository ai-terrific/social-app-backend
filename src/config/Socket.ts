import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";

import { JWT_SECRET } from ".";
import User from "../models/User";
import Post from "../models/Post";

export const run = (io: Server) => {
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      // Attach validated payload to socket data for persistent reference
      socket.data.user = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.data.user._id}`);

    socket.on(
      "createPost",
      async (data: { title: string; content: string }) => {
        try {
          const post = new Post({
            user: socket.data.user._id,
            title: data.title,
            content: data.content,
          });

          const newPost = await post.save();
          io.emit("postCreated", {
            newPost,
            message: "Post created successfully",
          });
        } catch (err: any) {
          socket.emit("error", { message: err.message });
        }
      },
    );

    socket.on("getPosts", async () => {
      try {
        const currentUser = await User.findById(socket.data.user._id);
        if (!currentUser)
          return socket.emit("error", { message: "User not found" });
        const posts = await Post.find({
          $or: [
            { user: currentUser._id },
            { user: { $in: currentUser.followers } },
          ],
        })
          .populate("user", ["username", "email"])
          .populate("upVotes", "username")
          .populate("downVotes", "username")
          .populate("comments.user", "username")
          .sort({ createdAt: -1 });
        socket.emit("getPosts", posts);
      } catch (err: any) {
        socket.emit("error", { message: err.message });
      }
    });

    socket.on(
      "addComment",
      async (data: { postId: string; content: string }) => {
        try {
          const post = await Post.findById(data.postId);
          if (!post) return socket.emit("error", { message: "Post not found" });

          const comment = {
            user: socket.data.user._id,
            content: data.content,
          };

          post.comments.push(comment);
          await post.save();
          io.emit("commentAdd", {
            postId: post._id,
            message: "comment added successfully",
          });
        } catch (err) {
          return socket.emit("error", { message: "Post not found" });
        }
      },
    );

    socket.on("upVote", async (data: { postId: string }) => {
      try {
        const post = await Post.findById(data.postId);
        if (!post) return socket.emit("error", { message: "Post not found" });
        if (
          !post.upVotes.includes(socket.data.user._id) &&
          !post.downVotes.includes(socket.data.user._id)
        ) {
          post.upVotes.push(socket.data.user._id);
          await post.save();
          io.emit("votePost", {
            message: "Upvoted successfully",
          });
        }
      } catch (err) {
        return socket.emit("error", { message: "Post not found" });
      }
    });

    socket.on("downVote", async (data: { postId: string }) => {
      try {
        const post = await Post.findById(data.postId);
        if (!post) return socket.emit("error", { message: "Post not found" });
        if (
          !post.upVotes.includes(socket.data.user._id) &&
          !post.downVotes.includes(socket.data.user._id)
        ) {
          post.downVotes.push(socket.data.user._id);
          await post.save();
          io.emit("downVotePost", {
            message: "Downvoted successfully",
          });
        }
      } catch (err) {
        return socket.emit("error", { message: "Post not found" });
      }
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};

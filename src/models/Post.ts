import { Schema, Types, model, Document } from "mongoose";

export interface IPost extends Document {
  user: Types.ObjectId;
  title: string;
  content: string;
  upVotes: Types.ObjectId[];
  downVotes: Types.ObjectId[];
  comments: {
    user: Types.ObjectId;
    content: string;
    createdAt?: Date;
  }[];
}

const postSchema = new Schema<IPost>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    upVotes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    downVotes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    comments: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
        content: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export default model<IPost>("Post", postSchema);

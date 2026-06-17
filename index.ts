import mongoose from "mongoose";
import http from "http";
import dotenv from "dotenv";
import chalk from "chalk";

import app from "./app";
import { MONGO_URI, PORT } from "./src/config";
import { errorHandler } from "./src/middlewares/errorHandler";

dotenv.config();

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(chalk.bgGreen("Connected to mongoDB..."));
  })
  .catch((err) => console.log(err));

app.use(errorHandler);

const server = http.createServer(app);

server.listen(PORT, () =>
  console.log(chalk.yellow(`Server is running on port ${PORT}`)),
);

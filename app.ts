import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import morgan from "morgan";

import userRoutes from "./src/routes/user";

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(morgan("dev"));

app.use("/api/user", userRoutes);

app.use(express.static("public"));

export default app;

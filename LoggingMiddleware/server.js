import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import logger from "./middleware/logger.js";
import urlRoutes from "./router/urlRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(logger);
app.use("/", urlRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT, () => console.log("Server running")))
  .catch(err => console.error(err));

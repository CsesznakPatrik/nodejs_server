import express from "express";
import { ensureAdmin, ensureAuthenticated } from "../middleware/auth.js";

const indexRouter = express.Router();

indexRouter.get("/", (req, res)=> {
    res.render("index", {user:req.session.user});
});

export default indexRouter;
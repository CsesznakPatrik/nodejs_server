import express from "express";
import { checkEmail, isString } from "../utils/utils.js";
import Feedback from "../models/Feedback.js";
import { ensureAuthenticated } from "../middleware/auth.js";

const feedbackRouter = express.Router();
feedbackRouter.use(ensureAuthenticated);

function checkErrors(feedback) {
    const nameIsString = isString(feedback.name);
    const messageIsString = isString(feedback.message);
    const isValidEmail = checkEmail(feedback.email);
    const errors = [];

    if (!nameIsString) {
        errors.push({
            message: "A névnek karakterláncnak kell lennie!",
            status: "danger"
        });
    }

    if (nameIsString && feedback.name.length < 4) {
        errors.push({
            message: "A névnek legalább 4 karakternek kell lennie!",
            status: "danger"
        });
    }

    if (!isValidEmail) {
        errors.push({
            message: "Az email cím formátuma nem megfelelő!",
            status: "danger"
        });
    }

    if (!messageIsString) {
        errors.push({
            message: "Az üzenetnek karakterláncnak kell lennie!",
            status: "danger"
        });
    }

    if (messageIsString && feedback.message.length < 20) {
        errors.push({
            message: "Az üzenetnek legalább 20 karaktert kell magába foglalnia!",
            status: "danger"
        });
    }

    return errors;
}

feedbackRouter.post("/add", async (req, res) => {
    try {
        if (req.session.user && req.session.user.role === "admin") {
            req.session.messages = [{
                message: "Adminként nem küldhetsz üzenetet!",
                status: "danger"
            }];

            return res.status(403).redirect("/feedbacks/messages");
        }

        const errors = checkErrors(req.body);
        const userID = req.session?.user?.id;

        if (errors.length > 0) {
            req.session.messages = errors;
            return res.status(400).redirect("/feedbacks/add");
        }

        const msg = req.body;
        msg.user = userID;

        await Feedback.create(req.body);

        req.session.messages = [{
            message: "Sikeres üzenetküldés!",
            status: "success"
        }];

        res.status(201).redirect(`/feedbacks/messages`);
    } catch (err) {
        req.session.messages = ["Nem sikerült kézbesíteni az üzenetet. Kérem, próbálja meg később!"];
        res.status(500).redirect(`/feedbacks/messages`);
    }
});

feedbackRouter.get("/add", async (req, res) => {
    try {
        const ejsObj = {
            user: req.session.user,
            messages: req.session.messages
        };

        req.session.messages = [];
        res.render("crud/add_feedback", ejsObj);
    } catch (err) {
        req.session.messages = ["Nem sikerült kézbesíteni az üzenetet. Kérem, próbálja meg később!"];
        res.status(500).redirect(`feedbacks/messages`);
    }
});

feedbackRouter.get("/messages", async (req, res) => {
    try {
        //saját id-m alapján kérem le
        const userID = req.session?.user?.id;
        const role = req.session?.user?.role;

        let feedbacks = role === "user" ? await Feedback.find({
            user: userID
        })
        : await Feedback.find();
        
        const ejsFile = role === "user" ? "feedbacks_user" : "feedbacks_admin";

        const ejsObj = {
            user: req.session.user,
            feedbacks: feedbacks,
            messages: req.session.messages
        };

        req.session.messages = [];
        res.render(ejsFile, ejsObj);
    } catch (err) {
        console.log(err);
        res.status(500).redirect(`/`);
    }
});

export default feedbackRouter;
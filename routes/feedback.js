import express from "express";
import { checkEmail, isString } from "../utils/utils.js";
import Feedback from "../models/Feedback.js";

const feedbackRouter = express.Router();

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

            return res.status(403).redirect("/");
        }

        const errors = checkErrors(req.body);
        let userID = req.session?.user?.id;


        if (errors.length > 0) {
            req.session.messages = errors;
            console.log(errors);
            return res.status(400).redirect("/");
        }

        const msg = req.body;
        msg.user = userID;

        await Feedback.create(req.body);

        req.session.messages = [{
            message: "Sikeres üzenetküldés!",
            status: "success"
        }];
        if (userID == null) {
          return res.status(201).redirect(`/`);
        }
        return res.status(201).redirect(`/`);
    } catch (err) {
        req.session.messages = ["Nem sikerült kézbesíteni az üzenetet. Kérem, próbálja meg később!"];
        res.status(500).redirect(`/`);
    }
});

feedbackRouter.get("/add", async (req, res) => {
        res.render("crud/add_feedback");
   
});

feedbackRouter.get("/messages", async (req, res) => {
    try {
        const role = req.session?.user?.role;

        const feedbacks = await Feedback.find().sort({ createdAt: -1 });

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
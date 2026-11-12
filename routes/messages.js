import express from "express";
import { isString } from "../utils/utils.js";
import Message from "../models/Message.js";

const messageRouter = express.Router();

function checkErrors(message) {
    const nameIsString = isString(message.name);
    const messageIsString = isString(message.message);
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email);
    const errors = [];

    if(!nameIsString) {
        errors.push({
            message:"A névnek karakterláncnak kell lennie!",
            status:"error"
        });
    }

    if(nameIsString && message.name.length < 4) {
        errors.push({
            message:"A névnek legalább 4 karakternek kell lennie!",
            status:"error"
        });
    }

    if(!isValidEmail) {
        errors.push({
            message:"Az email cím formátuma nem megfelelő!",
            status:"error"
        });
    }

    if(!messageIsString) {
        errors.push({
            message:"Az üzenetnek karakterláncnak kell lennie!",
            status:"error"
        });
    }

    if(messageIsString && message.message.length < 20) {
        errors.push({
            message:"Az üzenetnek legalább 20 karaktert kell magába foglalnia!",
            status:"error"
        });
    }

    return errors;
}

messageRouter.get("/", (req, res) => {
    const messages = req.session.messages || [];
    req.session.messages = [];
    res.render("messages", { messages });
},);

messageRouter.post("/add", async (req, res)=> {
    try {
        const errors = checkErrors(req.body);

        if (errors.length > 0) {
            req.session.messages = errors;
            return res.status(400).redirect("/messages");
        }

        const newMessage = Message.create(req.body);

        req.session.messages = [{
            message:"Sikeres üzenetküldés!",
            status:"success"
        }];

        res.status(201).redirect(`/messages`);
    } catch(err) {
        req.session.messages = ["Nem sikerült kézbesíteni az üzenetet. Kérem, próbálja meg később!"];
        res.status(500).redirect(`/messages`);
    }
});

export default messageRouter;
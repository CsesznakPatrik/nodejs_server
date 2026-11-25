import express from "express";
import { ensureAdmin } from "../middleware/auth.js";
import Category from "../models/Category.js";
import { isString } from "../utils/utils.js";

const categoriesRouter = express.Router();
categoriesRouter.use(ensureAdmin);

async function getCategories() {
    const categories = await Category.find();
    return categories;
}

async function getCategory(id) {
    const category = await Category.findById(id);
    return category;
}

function checkErrors(category) {
    const errors = [];
    const nameIsString = isString(category.name);
    const descIsString = isString(category.description);

    if (!nameIsString) {
        errors.push({
            status: "danger",
            message: "A név mezőt kötelező megadni!"
        });
    }

    if (!descIsString) {
        errors.push({
            status: "danger",
            message: "A leírás mezőt kötelező megadni!"
        });
    }

    if (nameIsString && category.name.length < 2) {
        errors.push({
            status: "danger",
            message: "A név mező értékének legalább 2 karakteresnek kell lennie!"
        });
    }

    if (descIsString
        && category.description.length !== 0
        && category.description.length < 20
    ) {
        errors.push({
            status: "danger",
            message: "A leírás mezőnek értékének legalább 20 karakteresnek kell lennie!"
        });
    }

    return errors;
}

categoriesRouter.get("/", async (req, res) => {
    const categories = await getCategories();

    const ejsObj = {
        categories: categories,
        user: req.session.user,
        messages: req.session.messages
    };

    req.session.messages = [];
    res.render("crud/list_categories", ejsObj);
});

categoriesRouter.get("/add", async (req, res) => {
    const ejsObj = {
        user: req.session.user,
        messages: req.session.messages,
        actionUrl: "/categories/add",
        isUpdate: false,
        category: {}
    };

    req.session.messages = [];
    res.render("crud/add_category", ejsObj);
});

categoriesRouter.post("/add", async (req, res) => {
    const category = req.body;

    const errors = checkErrors(category);

    if (errors.length > 0) {
        req.session.messages = errors;
        return res.status(400).redirect("/categories/add");
    }

    const newCategory = await Category.create(category);

    req.session.messages = [{
        status: "success",
        message: "Sikers felvitel"
    }];

    res.status(201).redirect("/categories/update/" + newCategory._id);
});

categoriesRouter.get("/update/:id", async (req, res) => {
    const categoryID = req.params.id;

    try {
        const category = await getCategory(categoryID);

        const ejsObj = {
            user: req.session.user,
            messages: req.session.messages,
            actionUrl: "/categories/update/" + categoryID,
            isUpdate: true,
            category: category
        };

        req.session.messages = [];
        res.render("crud/add_category", ejsObj);
    } catch(err) {
        console.log(err);
        res.redirect("/categories");
    }
});

categoriesRouter.put("/update/:id", async (req, res)=> {
    const categoryID = req.params.id;
    
    try {
        const category = req.body;
        const errors = checkErrors(category);

        if(errors.length > 0) {
            req.session.message = errors;
            return res.status(400).redirect("/categories/update/" + categoryID);
        }

        await Category.findByIdAndUpdate(categoryID, category);

        req.session.messages = [{
            status:"success",
            message:"Sikeres felülírás!"
        }];

        res.redirect("/categories/update/" + categoryID);
    } catch(err) {
        console.log(err);
        req.session.messages = ["Hiba történt. Kérem, próbálja meg később!"];
        res.status(500).redirect(`/categories/update/${categoryID}`);
    }
});

export default categoriesRouter;
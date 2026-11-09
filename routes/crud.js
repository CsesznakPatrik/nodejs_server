import express from "express";
import Product from "../models/Product.js";
import { ensureAdmin } from "../middleware/auth.js";
import { isNumeric, isString } from "../utils/utils.js";
import session from "express-session";

const crudRouter = express.Router();
crudRouter.use(ensureAdmin);

async function getProducts() {
    const products = await Product.find();
    return products;
}

crudRouter.get("/", async (req, res) => {
    const products = await getProducts();

    const ejsObj = {
        products: products,
        user: req.session.user
    };

    res.render("crud/list", ejsObj);
});

crudRouter.get("/add", async (req, res) => {
    const ejsObj = {
        user: req.session.user,
        messages: [],
        product: {},
        isUpdate:false
    };

    res.render("crud/add", ejsObj);
});

crudRouter.get("/update/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const product = await Product.findById(id);

        const ejsObj = {
            user: req.session.user,
            messages: [],
            product: product,
            isUpdate:true
        };

        res.render("crud/add", ejsObj);
    } catch (err) {
        res.redirect("/crud");
    }
});

crudRouter.post("/add", async (req, res) => {
    const ejsObj = {
        user: req.session.user,
        success: false,
        messages: []
    };

    const { name, category, price, stock } = req.body;

    console.log(price);

    const isNameString = isString(name);
    const isCategoryString = isString(category);
    const isPriceNum = isNumeric(price);
    const isStockNum = isNumeric(stock);
    const priceNum = parseInt(price);
    const stockNum = parseInt(stock);

    if (!isNameString) {
        ejsObj.messages.push("A terméknévnek karakterláncnak kell lennie!");
    }

    if (!isCategoryString) {
        ejsObj.messages.push("A termék kategóriának karakterláncnak kell lennie!");
    }

    if (!isPriceNum) {
        ejsObj.messages.push("Az árnak numerikusnak kell lennie!");
    }

    if (!isStockNum) {
        ejsObj.messages.push("A raktárkészletnek numerikusnak kell lennie!");
    }

    if (name.length < 3) {
        ejsObj.messages.push("A névnek legalább 3 karakteresnek kell lennie!");
    }

    if (category.length < 3) {
        ejsObj.messages.push("A termékkategóriának legalább 3 karakteresnek kell lennie!");
    }

    if (priceNum < 0) {
        ejsObj.messages.push("Az ár mező értéke nem lehet kisebb, mint nulla!");
    }

    if (stockNum < 0) {
        ejsObj.messages.push("A raktárkészlet mező értéke nem lehet kisebb, mint nulla!");
    }

    if (ejsObj.messages.length > 0) {
        return res.render("crud/add", ejsObj);
    }

    await Product.create({ name, category, price, stock });

    ejsObj.success = true;
    res.status(201).redirect("/crud");
});

crudRouter.post("/delete/:id", async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);

        res.status(201).redirect("/crud");
    } catch (err) {
        const products = await getProducts();

        return res.render("crud/list", {
            products: products,
            messages: ["A művelet meghiúsult!"],
            user: req.session.user
        });
    }
});



export default crudRouter;
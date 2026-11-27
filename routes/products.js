import express from "express";
import Product from "../models/Product.js";
import { ensureAdmin } from "../middleware/auth.js";
import { isNumeric, isString } from "../utils/utils.js";

const productsRouter = express.Router();
productsRouter.use(ensureAdmin);

async function getProducts() {
    const products = await Product.find();
    return products;
}

function checkErrors(name, category, price, stock) {
    const isNameString = isString(name);
    const isCategoryString = isString(category);
    const isPriceNum = isNumeric(price);
    const isStockNum = isNumeric(stock);
    const priceNum = parseInt(price);
    const stockNum = parseInt(stock);
    const errors = [];

    if (!isNameString) {
        errors.push({
            message:"A terméknévnek karakterláncnak kell lennie!",
            status:"danger"
        });
    }

    if (!isCategoryString) {
        errors.push({
            message:"A termék kategóriának karakterláncnak kell lennie!",
            status:"danger"
        });
    }

    if (!isPriceNum) {
        errors.push({
            message:"Az árnak numerikusnak kell lennie!",
            status:"danger"
        });
    }

    if (!isStockNum) {
        errors.push({
            message:"A raktárkészletnek numerikusnak kell lennie!",
            status:"danger"
        });
    }

    if (name.length < 3) {
        errors.push({
            message:"A névnek legalább 3 karakteresnek kell lennie!",
            status:"danger"
        });
    }

    if (category.length < 3) {
        errors.push({
            message:"A termékkategóriának legalább 3 karakteresnek kell lennie!",
            status:"danger"
        });
    }

    if (priceNum < 0) {
        errors.push({
            message:"Az ár mező értéke nem lehet kisebb, mint nulla!",
            status:"danger"
        });
    }

    if (stockNum < 0) {
        errors.push({
            message:"A raktárkészlet mező értéke nem lehet kisebb, mint nulla!",
            status:"danger"
        });
    }

    return errors;
}

productsRouter.get("/", async (req, res) => {
    const products = await getProducts();

    const ejsObj = {
        products: products,
        user: req.session.user,
        messages:req.session.messages
    };

    req.session.messages = [];

    res.render("crud/list_products", ejsObj);
});

productsRouter.get("/add", async (req, res) => {
    const ejsObj = {
        user: req.session.user,
        messages: req.session.messages,
        product: {},
        isUpdate: false,
        actionUrl: "/crud/add_product"
    };

    req.session.messages = [];

    res.render("crud/add_product", ejsObj);
});

productsRouter.get("/update/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const product = await Product.findById(id);

        const ejsObj = {
            user: req.session.user,
            messages: req.session.messages,
            product: product,
            isUpdate: true,
            actionUrl: "/crud/update/" + id
        };

        req.session.messages = [];

        res.render("crud/add_product", ejsObj);
    } catch (err) {
        res.redirect("/crud");
    }
});

productsRouter.post("/add_product", async (req, res) => {
    try {
        const { name, category, price, stock } = req.body;

        const errors = checkErrors(name, category, price, stock);

        if (errors.length > 0) {
            req.session.messages = errors;
            return res.status(400).redirect("/products/add");
        }

        const newProduct = await Product.create({ name, category, price, stock });
        req.session.messages = [{
            message: "Sikeres felvitel!",
            status: "success"
        }];

        res.redirect(`/products/update/${newProduct.id}`);
    } catch (err) {
        console.log(err);

        req.session.messages = [{
            message: "Hiba történt. Kérem, próbálja meg később!",
            status: "danger"
        }];
        res.status(500).redirect("/products/add");
    }
});

productsRouter.put("/update/:id", async (req, res) => {
    const productID = req.params.id;

    try {
        const { name, category, price, stock } = req.body;

        const errors = checkErrors(
            name, category,
            price, stock
        );

        if (errors.length > 0) {
            req.session.messages = errors;
            return res.render("crud/add", ejsObj);
        }

        await Product.findByIdAndUpdate(productID, { name, category, price, stock });

        req.session.messages = [{
            message:"Sikeres felülírás!",
            status:"success"
        }];

        res.redirect(`/crud/update_product/${productID}`);
    } catch (err) {
        console.log(err);
        req.session.messages = ["Hiba történt. Kérem, próbálja meg később!"];
        res.status(500).redirect(`/crud/update_product/${productID}`);
    }
});

productsRouter.delete("/delete/:id", async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);

        req.session.messages = [{
            message:"Sikeres törlés!",
            status:"success"
        }];

        res.status(201).redirect("/products");
    } catch (err) {
        console.log(err);
        req.session.messages = ["A törlés meghiúsult. Kérem, próbálja meg később!"];
        res.status(500).redirect("/products");
    }
});

export default productsRouter;
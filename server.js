import express from "express";
import dotenv from "dotenv";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import indexRouter from "./routes/index.js";
import connectDB from "./config/db.js";
import methodOverride from "method-override";
import feedbackRouter from "./routes/feedback.js";
import productsRouter from "./routes/products.js";
import categoriesRouter from "./routes/categories.js";
import databaseRouter from "./routes/database.js";

async function main() {
    const port = process.env.PORT || 3000;
    dotenv.config();

    await connectDB();

    const app = express();
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    /*
        A middleware egy kód, objektum, kódrészlet, függvényt, stb...
        ami a HTTP kérés és válasz közé ékelődik be.
    */
    //lehetővé teszi az URL kódolt adatok fogadását a bodyból
    //?kulcs=érték&kulcs2=érték2
    //{extended:true} -> beágyazott adatokat is tud fogadni (objketumban objektum)
    app.use(express.urlencoded({ extended: true }));
    //app.use(express.json());
    app.use(methodOverride(function (req, _) {
        if (req.body && typeof req.body === 'object' && '_method' in req.body) {
            var method = req.body._method;
            delete req.body._method;
            return method;
        }
    }))

    /*
        resave -> ha true, és nem változik a session, akkor is elmenti újra és újra
        saveUninitialized -> amíg még nem írtunk semmit sem a sessionbe
            (még nem volt bejelentkezés vagy más esemény), akkor nem menjtük el,
            ha false (az üres objektumot nem mentjük el)
        Ilyenkor alap helyzetben mindig memóriába ment az express session,
        ami azt jelenti, hogyha újraindul a szerver, akkor elvesznek
        a munkamenetek.
            - használhatunk adatbázist is a munkamenetek mentésére
            - használhatunk REDIST
    */

    app.use(session({
        secret: process.env.SESSION_SECRET || "secretKey",
        resave: false,
        saveUninitialized: false
    }));
      app.use((req, res, next) => {
    res.locals.user = req.session?.user || null;
    res.locals.messages = req.session?.messages || [];
    req.session.messages = [];
    next();
});

    app.set('view engine', 'ejs');
    /*
        Ezzel tesszük lehetővé, hogy a statikus ejs 
        fájlokhoz hozzáférjen a rendszer.
        Különben sima url-ként (API endpointként)
        fog tekinteni mindenre a backend rendszer.
    */

    app.set('views', path.join(__dirname, 'views'));
    app.use("/auth", authRoutes);
    app.use("/", indexRouter);
    app.use("/products", productsRouter);
    app.use("/feedbacks", feedbackRouter);
    app.use("/categories", categoriesRouter);
    app.use("/database", databaseRouter);
    app.listen(
        port, console.log(`The app is listening to on port ${port}`)
    );
}

main();
import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

/*
    A routes-ban fogjuk létrehozni a különböző API endpointokat.
    Az auth.js-ben lesz a regisztráció és a bejelentkezés.
*/

const authRoutes = express.Router();

authRoutes.get("/register", async (_, res) => {
    res.render("register", { user: null, messages: null });
});

authRoutes.get("/login", async (_, res) => {
    res.render("login", { user: null, message: null });
});

/*
    req: kérés
    res: válasz (ezt mi tudjuk használni, hogy választ küljünk a kliensnek)
*/
authRoutes.post("/register", async (req, res) => {
    /*
        req.body -> HTTP üzenettest (az adatok, amiket a kliens küldött)
        Ez így nem biztonságos!!!
    */
    const { username, password, role } = req.body;
    const messages = [];

    try {
        /*
            Megkeressük, hogy létezik-e az adott username.
            Ha létezik, akkor nem visszük fel.

            Megadunk egy objektumot.
            {username:username}
            Az objektum kulcsa a mező neve az adatbázisban,
            az értéke pedig az az érték, amit keresünk.
        */
        const existingUser = await User.findOne(
            { username }
        );

        //ha az existingUser objektum nem null értékű
        //akkor küldönk valami hibaüzenetet
        if (existingUser) {
            return res.render("register", { user: null, messages: ["Már létezik ilyen felhasználó!"] });
        }

        if (username.length < 4)
            messages.push("A felhasználónévnek legalább 4 karakteresnek kell lennie!");
        if (password.length < 6)
            messages.push("A jelszónak legalább 6 karakteresnek kell lennie!");

        if (messages.length !== 0) {
            return res.render("register", { user: null, messages: messages });
        }

        //salt
        const hashedPass = await bcrypt.hash(password, 10);

        //létrehozzuk a dokumentumot
        const user = new User({
            username: username,
            password: hashedPass,
            role: role
        });

        //ezzel a mozzanattal mentjük el az adatbázisba
        await user.save();

        res.redirect("/auth/login");
    } catch (err) {
        console.log(err);
        return res.render("register", { user: null, message: "Nem várt hiba történt. Próbáld meg később!" });
    }
});

authRoutes.post("/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });

        /*
            Ha a user null, akkor visszakapunk egy true
            értéket, és bemegyünk az ifbe.
        */
        if (!user) {
            return res.render("login", { message: "Nem létezik ilyen felhasználó!", user: null })
        }

        /*
            A compare a még nem hashelt jelszót összehasonlítja
            a hash-el, ami az adatbázisban szerepel.
        */
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.render("login", { message: "Helytelen jelszó!", user: null })
        }

        /*
            Ebből a sessionből fogja tudni a rendszer,
            hogy ki kicsoda. 
            Ehhez a session-höz kapunk egy cookie-t,
            ami lényegében egy titkosított kulcs,
            ami alapján el lehet érni a sessionből
            a user adatokat.
        */
        req.session.user = {
            id: user._id,
            username: user.username,
            role: user.role
        };

        res.redirect("/");
    } catch (err) {
        console.log(err);
        return res.render("register", { user: null, message: "Nem várt hiba történt. Próbáld meg később!" });
    }
});

authRoutes.get("/logout", async (req, res) => {
    req.session.user = null;
    res.redirect("/");
});

export default authRoutes;
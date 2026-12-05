import express from "express";
import Helyseg from "../models/Helyseg.js";
import Szalloda from "../models/Szalloda.js";
import Tavasz from "../models/Tavasz.js";

const databaseRouter = express.Router();

databaseRouter.get("/", async (req, res) => {
    try {
        const selectedOrszag = (req.query.orszag || "").trim();
        const selectedEllatas = req.query.ellatas || "all"; // "all" | "felpanzio" | "teljes"

        const [helysegek, szallodak, utak] = await Promise.all([
            Helyseg.find().sort({ nev: 1 }).lean(),
            Szalloda.find().sort({ nev: 1 }).lean(),
            Tavasz.find().sort({ indulas: 1, sorszam: 1 }).lean()
        ]);

        const helysegMap = new Map(helysegek.map((h) => [h.az, h]));
        const szallodaMap = new Map(szallodak.map((s) => [s.az, s]));

        const enrichedUtak = utak
            .map((ut) => {
                const szalloda = szallodaMap.get(ut.szalloda_az) || null;
                const helyseg = szalloda ? (helysegMap.get(szalloda.helyseg_az) || null) : null;
                return {
                    ...ut,
                    szalloda,
                    helyseg
                };
            })
            .filter((item) => {
                if (selectedOrszag && item.helyseg?.orszag !== selectedOrszag) {
                    return false;
                }
                if (selectedEllatas === "felpanzio" && item.szalloda?.felpanzio !== true) {
                    return false;
                }
                if (selectedEllatas === "teljes" && item.szalloda?.felpanzio !== false) {
                    return false;
                }
                return true;
            });

        const orszagok = [...new Set(helysegek.map((h) => h.orszag).filter(Boolean))].sort();

        res.render("database", {
            user: res.locals.user,
            messages: res.locals.messages,
            utak: enrichedUtak,
            szallodak,
            helysegek,
            helysegMap,
            orszagok,
            selectedOrszag,
            selectedEllatas
        });
    } catch (err) {
        console.error("Adatbázis oldal hiba:", err);
        req.session.messages = [{
            message: "Nem sikerült betölteni az adatbázis adatokat.",
            status: "danger"
        }];
        return res.status(500).redirect("/");
    }
});

export default databaseRouter;
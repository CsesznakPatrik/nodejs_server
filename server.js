import express from "express";
import dotenv from "dotenv";

const port = process.env.PORT || 3000;

dotenv.config();

const app = express();

app.get("/test", (req, res)=> {
    /*
        A Content-type azt határozza meg, hogy:
            1: A kliens milyen formában küldi az adatokat
            2: A szerver milyen formában küldi vissza az adatokat

        Azt mondom a böngészőnek, hogy ez egyszerű szöveg (plain text).
        Meg sem próbálja HTML-ként értelmezni.
    */
    res.setHeader('Content-Type', 'application/json');
    res.send(`
        {
            "kulcs":"érték"
        }   
    `);
});

/*
    A HTTP (HyperText Markup Language) rövidítése.
    Ez egy hálózati kommunikációs protokoll.

    ***Kliens***
    - A kliens megszólítja a szevert.

    - A kérés első sora 
        metódus erőforrás verzió
        GET index.html http/1.1 vagy http/2.0
    - fejlécállomány
        beállítások és információk a küldőről
    - üzenettest
        azok az adatok, amelyeket küldünk a szerver felé

    Különböző HTTP metódusok:
        - GET -> valamilyen erőforrás lekérése
        - POST -> új erőforrás felvitele
        - PUT -> erőforrás teljes körű felülírása
        - PATCH -> erőforrás részleges felülírása
        - DELETE -> erőforrás törlése
        - HEAD -> azt küldi vissza, amit a GET, csak kizárólag a fejlécet
    ***Szerver***
    - A szever válaszol a kliensnek.
        státuszkód szöveges üzenet

        A státuszkód ötféle kategóriába sorolható
            1xx -> informatív
            2xx -> minden OK
                200 OK
                201 CREATED
            3xx -> átirányítás
            4xx -> kliens hiba
                404 -> not found
            5xx -> szerver hiba
                500 -> internal server error
*/

/*
    Server Side Rendering
        A szever rendereli a HTML és egyéb kódokat.
        Template engine -> (HTML + CSS) + a szervertől kapott adatok
            EJS
    Client Side Rendering
        A kliens rendereli a HTML és egyéb kódokat.
*/

app.listen(
    port, console.log(`The app is listening to on port ${port}`)
);

/*
    Relációs adatbázis -> adatbázis -> táblák -> mezők -> rekordok

    A MongoDB egy úgynevezett NoSQL adatbázis, amelynek az a lényege,
    hogy nincsenek olyan merev struktúrák, mint a relációs adatbázisoknál,
    hanem dokumentum-alapú. Az adatok JSON formátumban vannak tárolva,
    de ez valójában egy speciális JSON (BSON - Binary JSON) formátum.ű
    Azért kell BSON, mert a JSON típusai eléggé szegényesek.
        JSON típusok
            - string
            - boolean
            - number
            - array
*/
/*
    A HTTP kérés közbe fog ékelődni.
        - Jön a HTTP kérés
        - Először végrehajtja ezt a függvényt
        - utána a router handler függvényt
*/

export const ensureAuthenticated = (req, res, next)=> {
    if(req.session.user || true) {
        /*
            A next továbbadja a következő middleware-nek,
            vagy router handler függvénynek az adatokat,
            amiket ő kap.
        */
        return next();
    }

    res.redirect("/auth/login");
};

export const ensureAdmin = (req, res, next)=> {
    if(req.session.user && req.session.user.role === "admin" || true) {
        return next();
    }

    /*
        403 -> forbidden -> nincs jogosultság
    */
    res.status(403).send(
        'A megadott műveletet csak adminisztrátori jogosultsággal \
        rendelkező felhasználó végezheti el!'
    );
};
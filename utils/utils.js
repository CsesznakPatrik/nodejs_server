export function isString(str) {
    return typeof str === "string";
}

export function isNumeric(num) {
    return Number.isFinite(parseInt(num));
}

export function checkEmail(email) {
    if(!isString(email)) return false;
    const regex = /^[\w\_\-\.]{1,255}\@[\w\_\-\.]{1,255}\.[\w]{2,8}$/;
    return regex.test(email);
}
export function isString(str) {
    return typeof str === "string";
}

export function isNumeric(num) {
    return Number.isFinite(parseInt(num));
}
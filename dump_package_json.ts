import fs from "fs";
import path from "path";

const pkgPath = path.resolve("node_modules/better-auth/package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

console.log(JSON.stringify(pkg.exports, null, 2));
fs.writeFileSync("package_exports.txt", JSON.stringify(pkg.exports, null, 2));

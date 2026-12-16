const { defineConfig, globalIgnores } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

// src/shared is copied from the web app and linted there.
module.exports = defineConfig([expo, globalIgnores(["dist/**", ".expo/**", "src/shared/**"])]);

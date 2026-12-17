/**
 * templateService.js
 * ------------------
 * Loads an HTML email template and fills in its {{placeholders}}.
 *
 * Example:
 *   renderTemplate("welcome-email", { name: "Keerthana", dashboardUrl: "http://localhost:3000" })
 *   → full HTML string with "Hello, Keerthana! 👋"
 */

"use strict";

const fs = require("fs");
const path = require("path");

// __dirname = the folder this file is in (src/services).
// ".." goes up one level to src/, then into templates/.
// This works no matter which folder you run `node` from.
const TEMPLATES_DIR = path.join(__dirname, "..", "templates");

/**
 * Read a template file and replace every {{key}} with data[key].
 *
 * @param {string} templateName - file name without ".html", e.g. "welcome-email"
 * @param {object} data         - values for the placeholders, e.g. { name: "Keerthana" }
 * @returns {string} the finished HTML
 */
function renderTemplate(templateName, data = {}) {
    // 1. Build the full path to the template file
    const filePath = path.join(TEMPLATES_DIR, `${templateName}.html`);

    // 2. Stop with a clear message if the template doesn't exist
    if (!fs.existsSync(filePath)) {
        throw new Error(`Email template not found: ${templateName}.html`);
    }

    // 3. Read the file as text
    let html = fs.readFileSync(filePath, "utf8");

    // 4. Replace every {{key}} with its value
    for (const [key, value] of Object.entries(data)) {
        html = html.replaceAll(`{{${key}}}`, String(value));
    }

    // 5. Warn if any placeholder was left unfilled (helps catch typos)
    const leftover = html.match(/{{\s*\w+\s*}}/g);
    if (leftover) {
        console.warn(`[templateService] Unfilled placeholders in ${templateName}: ${leftover.join(", ")}`);
    }

    return html;
}

module.exports = { renderTemplate };

"use strict";

// Load .env FIRST, before any other file reads process.env
require("dotenv").config();

const { sendWelcomeEmail } = require("./src/services/emailService");

async function main() {
    // For now we use a hard-coded user. Later this will come from the
    // registration API (Express) and the database (MongoDB).
    const user = {
        name: "Keerthana",
        email: process.env.EMAIL_TO,
    };

    const sent = await sendWelcomeEmail(user);
    if (!sent) {
        process.exitCode = 1; // makes CI / the terminal see it as a failure
    }
}

// Only run when executed directly (`node index.js`), not when required by tests
if (require.main === module) {
    main().catch((error) => {
        console.error("[index] " + error.message);
        process.exit(1);
    });
}

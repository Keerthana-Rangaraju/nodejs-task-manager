/**
 * emailService.js
 * ---------------
 * Everything to do with sending emails lives here.
 * It knows about users, tasks and priorities; templateService only knows about HTML.
 *
 * Needs these environment variables (loaded by the entry file with dotenv):
 *   SENDGRID_API_KEY, EMAIL_FROM, DASHBOARD_URL
 */

"use strict";

const sgMail = require("@sendgrid/mail");
const { renderTemplate } = require("./templateService");

// Colours for the priority badge in the task-assigned email.
// This is "business knowledge", so it belongs here, not in the template.
const PRIORITY_STYLES = {
    High: { color: "#dc2626", bg: "#fee2e2" },
    Medium: { color: "#2563eb", bg: "#dbeafe" },
    Low: { color: "#059669", bg: "#d1fae5" },
};

function getDashboardUrl() {
    return process.env.DASHBOARD_URL || "http://localhost:3000";
}

/**
 * Low-level helper: send any email through SendGrid.
 * @returns {Promise<boolean>} true when sent, false when it failed
 */
async function sendEmail({ to, subject, html }) {
    const apiKey = process.env.SENDGRID_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        throw new Error("SENDGRID_API_KEY and EMAIL_FROM must be set in .env");
    }

    // Set the key here (not at the top of the file) so it is read
    // after dotenv has loaded .env in the entry file.
    sgMail.setApiKey(apiKey);

    try {
        const [response] = await sgMail.send({ to, from, subject, html });
        console.log(`[emailService] Sent "${subject}" to ${to} (status ${response.statusCode})`);
        return true;
    } catch (error) {
        console.error(`[emailService] Failed to send "${subject}" to ${to}`);
        console.error(error.response ? JSON.stringify(error.response.body, null, 2) : error.message);
        return false;
    }
}

/**
 * Welcome email, sent after a user registers.
 * @param {{ name: string, email: string }} user
 */
async function sendWelcomeEmail(user) {
    const html = renderTemplate("welcome-email", {
        name: user.name,
        dashboardUrl: getDashboardUrl(),
    });

    return sendEmail({
        to: user.email,
        subject: `Welcome to Task Manager, ${user.name}! 👋`,
        html,
    });
}

/**
 * Sent to a user when someone assigns them a task.
 * @param {{ name: string, email: string }} user
 * @param {{ id?: string, title: string, dueDate: string, priority: "High"|"Medium"|"Low" }} task
 * @param {string} assignedBy - name of the person who assigned it
 */
async function sendTaskAssignedEmail(user, task, assignedBy) {
    const style = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
    const taskUrl = task.id ? `${getDashboardUrl()}/tasks/${task.id}` : getDashboardUrl();

    const html = renderTemplate("task-assigned-email", {
        name: user.name,
        assignedBy,
        taskTitle: task.title,
        dueDate: task.dueDate,
        priority: task.priority,
        priorityColor: style.color,
        priorityBg: style.bg,
        taskUrl,
    });

    return sendEmail({
        to: user.email,
        subject: `New task assigned: ${task.title}`,
        html,
    });
}

/**
 * Sent when a user completes a task.
 * @param {{ name: string, email: string }} user
 * @param {{ title: string }} task
 */
async function sendTaskCompletedEmail(user, task) {
    const html = renderTemplate("task-completed-email", {
        name: user.name,
        taskTitle: task.title,
        dashboardUrl: getDashboardUrl(),
    });

    return sendEmail({
        to: user.email,
        subject: `Task completed: ${task.title} 🎉`,
        html,
    });
}

module.exports = {
    sendWelcomeEmail,
    sendTaskAssignedEmail,
    sendTaskCompletedEmail,
};

const { google } = require("googleapis");
const nodemailer = require("nodemailer");
const config = require("../config/config");

const oauth2Client = new google.auth.OAuth2(
    config.GOOGLE_CLIENT_ID,
    config.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
    refresh_token: config.GOOGLE_REFRESH_TOKEN
});

const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client
});

// Generate email without using SMTP
const transporter = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
    newline: "windows"
});

const sendEmail = async (to, subject, text, html) => {
    try {
        const email = await transporter.sendMail({
            from: `"AutoCare" <${config.GOOGLE_USER}>`,
            to,
            subject,
            text,
            html
        });

        const raw = email.message.toString("base64url");

        const response = await gmail.users.messages.send({
            userId: "me",
            requestBody: { raw }
        }, {
            timeout: 15000
        });

        console.log("Email sent successfully!");

        return response.data;

    } catch (error) {
        console.error("Email delivery failed:", error.message);

        throw new Error("Unable to send verification email.");
    }
};

module.exports = sendEmail;
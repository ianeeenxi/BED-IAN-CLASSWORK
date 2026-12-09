require('dotenv').config();

module.exports = {
    server: 'localhost',
    port: 1433,
    database: 'NPBookstore',
    user: 'npbookstore_user',
    password: process.env.DB_PASSWORD,
    options: {
        trustServerCertificate: true
    }
};
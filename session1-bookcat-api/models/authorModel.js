const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllAuthors() {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .query('SELECT AuthorID, Name FROM Author');

    return result.recordset;
}

async function getAuthorById(id) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('id', id)
        .query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');

    return result.recordset[0] || null;
}

async function createAuthor(id, name) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('id', id)
        .input('name', name)
        .query('INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)');

    return result.recordset[0];
}

async function updateAuthor(id, name) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('id', id)
        .input('name', name)
        .query('UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id');

    return result.recordset[0] || null;
}

async function deleteAuthor(id) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('id', id)
        .query('DELETE FROM Author WHERE AuthorID = @id');

    return result.rowsAffected[0] > 0;
}

async function countAuthors() {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .query('SELECT COUNT(*) AS Total FROM Author');

    return result.recordset[0].Total;
}

module.exports = {
    getAllAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    deleteAuthor,
    countAuthors
};
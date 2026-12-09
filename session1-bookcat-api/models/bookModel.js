const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllBooks(title) {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();

    let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';

    if (title) {
        query += " WHERE Title LIKE '%' + @title + '%'";
        request.input('title', sql.VarChar(200), title);
    }

    const result = await request.query(query);
    return result.recordset;
}

async function getBookByIsbn(isbn) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .query('SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn');

    return result.recordset[0] || null;
}

async function createBook(book) {
    const pool = await sql.connect(dbConfig);
    const transaction = new sql.Transaction(pool);

    await transaction.begin();

    try {
        const result = await transaction.request()
            .input('isbn', sql.Char(10), book.isbn)
            .input('title', sql.VarChar(200), book.title)
            .input('yearPublish', sql.Char(4), book.yearPublish)
            .input('publisherId', sql.SmallInt, book.publisherId)
            .input('bookCat', sql.Char(2), book.bookCat)
            .query('INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)');

        await transaction.request()
            .input('isbn', sql.Char(10), book.isbn)
            .input('authorId', sql.SmallInt, book.authorId)
            .query('INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)');

        await transaction.commit();

        return result.recordset[0];
    } catch (err) {
        try {
            await transaction.rollback();
        } catch (rollbackErr) {
            console.error(rollbackErr);
        }

        throw err;
    }
}

module.exports = {
    getAllBooks,
    getBookByIsbn,
    createBook
};
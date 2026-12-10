
require('dotenv').config();

const express = require('express');
const sql = require('mssql');

const dbConfig = require('./dbConfig');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();

app.use(express.json());

// Home
app.get('/', (req, res) => {
    res.send('BED API is running');
});

// Database connection test
app.get('/db-test', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .query('SELECT COUNT(*) AS Total FROM Author');

        res.json({
            connected: true,
            authors: result.recordset[0].Total
        });
    } catch (err) {
        res.status(500).json({
            connected: false,
            error: err.message
        });
    }
});

// GET all authors
app.get('/authors', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .query('SELECT AuthorID, Name FROM Author');

        res.status(200).json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET one author
app.get('/authors/:id', async (req, res) => {
    const authorId = parseInt(req.params.id);

    if (isNaN(authorId))
        return res.status(400).json({
            error: 'Invalid author id'
        });

    try {
        const pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .input('id', authorId)
            .query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');

        if (result.recordset.length === 0)
            return res.status(404).json({ error: 'Not found' });

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// POST a new author
app.post('/authors', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .input('id', req.body.id)
            .input('name', req.body.name)
            .query('INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)');

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// PUT update an author
app.put('/authors/:id', async (req, res) => {
    const authorId = parseInt(req.params.id);

    if (isNaN(authorId))
        return res.status(400).json({
            error: 'Invalid author id'
        });

    try {
        const pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .input('id', authorId)
            .input('name', req.body.name)
            .query('UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id');

        if (result.rowsAffected[0] === 0)
            return res.status(404).json({ error: 'Not found' });

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// DELETE an author
app.delete('/authors/:id', async (req, res) => {
    const authorId = parseInt(req.params.id);

    if (isNaN(authorId))
        return res.status(400).json({
            error: 'Invalid author id'
        });

    try {
        const pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .input('id', authorId)
            .query('DELETE FROM Author WHERE AuthorID = @id');

        if (result.rowsAffected[0] === 0)
            return res.status(404).json({ error: 'Not found' });

        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Book routes
app.get('/books', bookController.getAllBooks);

app.get('/books/:isbn', bookController.getBookByIsbn);

app.post('/books', bookController.createBook);

// BookCopy routes
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);

app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);

app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);

app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);

app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);

// Lab 11 - Add a Copy
app.post('/books/:isbn/copies', bookCopyController.createCopy);

// Start server
app.listen(3000, () => {
    console.log('Listening on port 3000');
});

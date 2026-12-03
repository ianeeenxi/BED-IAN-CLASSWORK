require('dotenv').config();

const express = require('express');
const sql = require('mssql');
const app = express();

app.use(express.json());

const dbConfig = {
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        trustServerCertificate: true
    }
};

// Home route
app.get('/', (req, res) => {
    res.send('Welcome to the Book Category API');
});

// GET all publishers
app.get('/publishers', async (req, res) => {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .query('SELECT * FROM Publisher');

        res.status(200).json(result.recordset);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});

// GET a specific publisher
app.get('/publishers/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Publisher WHERE PublisherID = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Publisher not found' });
        }

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});

// POST a new publisher
app.post('/publishers', async (req, res) => {
    const { publisherId, name } = req.body;

    if (!publisherId || !name) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, publisherId)
            .input('name', sql.NVarChar, name)
            .query(`
                INSERT INTO Publisher (PublisherID, Name)
                OUTPUT INSERTED.*
                VALUES (@id, @name)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});

// PUT - update a publisher
app.put('/publishers/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name } = req.body;

    if (isNaN(id) || !name) {
        return res.status(400).json({ error: 'Invalid input' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .query(`
                UPDATE Publisher
                SET Name = @name
                WHERE PublisherID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Publisher not found' });
        }

        res.status(200).json({ message: 'Publisher updated' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});

// DELETE a publisher
app.delete('/publishers/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Publisher WHERE PublisherID = @id');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Publisher not found' });
        }

        res.status(204).send();
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});

// Start server
// GET all authors
app.get('/authors', async (req, res) => {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .query('SELECT AuthorID, Name FROM Author');

        res.status(200).json(result.recordset);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});
// GET author by ID
app.get('/authors/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Author not found' });
        }

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});
// POST a new author
app.post('/authors', async (req, res) => {
    const { id, name } = req.body;

    if (!id || !name) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .query(`
                INSERT INTO Author (AuthorID, Name)
                OUTPUT INSERTED.*
                VALUES (@id, @name)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});
// PUT - update an author
app.put('/authors/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name } = req.body;

    if (isNaN(id) || !name) {
        return res.status(400).json({ error: 'Invalid input' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .query(`
                UPDATE Author
                SET Name = @name
                WHERE AuthorID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Author not found' });
        }

        res.status(200).json({ updated: true });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});
// DELETE an author
app.delete('/authors/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Author WHERE AuthorID = @id');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Author not found' });
        }

        res.status(204).send();
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});
app.listen(3000, () => {
    console.log('Listening on port 3000');
});
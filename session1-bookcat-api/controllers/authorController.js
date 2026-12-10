const authorModel = require('../models/authorModel');

async function getAllAuthors(req, res) {
    try {
        const authors = await authorModel.getAllAuthors();
        res.status(200).json(authors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function getAuthorById(req, res) {
    const id = parseInt(req.params.id);

    if (isNaN(id))
        return res.status(400).json({
            error: 'Invalid author id'
        });

    try {
        const author = await authorModel.getAuthorById(id);

        if (author === null)
            return res.status(404).json({ error: 'Not found' });

        res.status(200).json(author);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function createAuthor(req, res) {
    try {
        const author = await authorModel.createAuthor(
            req.body.id,
            req.body.name
        );

        res.status(201).json(author);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function updateAuthor(req, res) {
    const id = parseInt(req.params.id);

    if (isNaN(id))
        return res.status(400).json({
            error: 'Invalid author id'
        });

    try {
        const author = await authorModel.updateAuthor(
            id,
            req.body.name
        );

        if (author === null)
            return res.status(404).json({ error: 'Not found' });

        res.status(200).json(author);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function deleteAuthor(req, res) {
    const id = parseInt(req.params.id);

    if (isNaN(id))
        return res.status(400).json({
            error: 'Invalid author id'
        });

    try {
        const deleted = await authorModel.deleteAuthor(id);

        if (!deleted)
            return res.status(404).json({ error: 'Not found' });

        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function dbTest(req, res) {
    try {
        const total = await authorModel.countAuthors();

        res.json({
            connected: true,
            authors: total
        });
    } catch (err) {
        res.status(500).json({
            connected: false,
            error: err.message
        });
    }
}

module.exports = {
    getAllAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    deleteAuthor,
    dbTest
};
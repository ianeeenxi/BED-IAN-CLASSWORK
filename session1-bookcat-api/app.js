require('dotenv').config();

const express = require('express');

const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();

app.use(express.json());

// Home
app.get('/', (req, res) => {
    res.send('BED API is running');
});

// Database connection test
app.get('/db-test', authorController.dbTest);

// Author routes
app.get('/authors', authorController.getAllAuthors);

app.get('/authors/:id', authorController.getAuthorById);

app.post('/authors', authorController.createAuthor);

app.put('/authors/:id', authorController.updateAuthor);

app.delete('/authors/:id', authorController.deleteAuthor);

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
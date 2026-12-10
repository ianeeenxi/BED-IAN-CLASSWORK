
const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getCopy(isbn, copyNo) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query('SELECT ISBN, CopyNo, RentalRate, Status FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo');

    return result.recordset[0] || null;
}

async function updateRate(isbn, copyNo, rentalRate) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .input('rentalRate', sql.SmallMoney, rentalRate)
        .query('UPDATE BookCopy SET RentalRate = @rentalRate OUTPUT INSERTED.* WHERE ISBN = @isbn AND CopyNo = @copyNo');

    return result.recordset[0] || null;
}

async function deleteCopy(isbn, copyNo) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query('DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo');

    return result.rowsAffected[0] > 0;
}

async function checkAvailable(isbn, copyNo) {
    const copy = await getCopy(isbn, copyNo);

    if (copy === null) return null;

    return copy.Status === 'D';
}

async function markRented(isbn, copyNo) {
    const pool = await sql.connect(dbConfig);

    await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query("UPDATE BookCopy SET Status = 'M' WHERE ISBN = @isbn AND CopyNo = @copyNo");
}

async function markReturned(isbn, copyNo) {
    const pool = await sql.connect(dbConfig);

    await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .query("UPDATE BookCopy SET Status = 'D' WHERE ISBN = @isbn AND CopyNo = @copyNo");
}

// Lab 11 - Add a copy
async function addCopy(isbn, copyNo, rentalRate) {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
        .input('isbn', sql.Char(10), isbn)
        .input('copyNo', sql.TinyInt, copyNo)
        .input('rentalRate', sql.SmallMoney, rentalRate)
        .query(`
            INSERT INTO BookCopy
                (ISBN, CopyNo, RentalRate, Status, DateIn)
            OUTPUT INSERTED.*
            VALUES (@isbn, @copyNo, @rentalRate, 'D',
                    CAST(GETDATE() AS date))
        `);

    return result.recordset[0];
}

module.exports = {
    getCopy,
    updateRate,
    deleteCopy,
    checkAvailable,
    markRented,
    markReturned,
    addCopy
};

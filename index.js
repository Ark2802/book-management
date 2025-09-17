const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.json());

const DB_PATH = path.join(__dirname, "db.json");

function readBooks() {
  const data = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(data).books;
}

function writeBooks(books) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ books }, null, 2));
}

// Root route: API usage instructions
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Book Management API!",
    routes: [
      { method: "GET", path: "/books", description: "Fetch all books" },
      {
        method: "GET",
        path: "/books/:id",
        description: "Fetch a single book by id",
      },
      {
        method: "POST",
        path: "/books",
        description: "Add a new book (JSON: title, author, year)",
      },
      { method: "PUT", path: "/books/:id", description: "Update a book by id" },
      {
        method: "DELETE",
        path: "/books/:id",
        description: "Delete a book by id",
      },
      {
        method: "GET",
        path: "/books/author/:authorName",
        description: "Get books by author (case-insensitive)",
      },
      {
        method: "GET",
        path: "/books/year/:year",
        description: "Get books by year",
      },
      {
        method: "GET",
        path: "/books/search/:keyword",
        description: "Search books by keyword in title or author",
      },
      {
        method: "GET",
        path: "/books/author/:authorName/year/:year",
        description: "Get books by author and year",
      },
    ],
  });
});

// GET /books - fetch all books
app.get("/books", (req, res) => {
  const books = readBooks();
  res.status(200).json(books);
});

// GET /books/:id - fetch book by id
app.get("/books/:id", (req, res) => {
  const books = readBooks();
  const book = books.find((b) => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.status(200).json(book);
});

// POST /books - add new book
app.post("/books", (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    return res.status(400).json({ message: "Invalid data" });
  }
  const books = readBooks();
  const id = books.length ? books[books.length - 1].id + 1 : 1;
  const newBook = { id, title, author, year };
  books.push(newBook);
  writeBooks(books);
  res.status(201).json(newBook);
});

// PUT /books/:id - update book
app.put("/books/:id", (req, res) => {
  const { title, author, year } = req.body;
  const books = readBooks();
  const idx = books.findIndex((b) => b.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: "Book not found" });
  books[idx] = { ...books[idx], title, author, year };
  writeBooks(books);
  res.status(200).json(books[idx]);
});

// DELETE /books/:id - delete book
app.delete("/books/:id", (req, res) => {
  const books = readBooks();
  const idx = books.findIndex((b) => b.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: "Book not found" });
  const deleted = books.splice(idx, 1);
  writeBooks(books);
  res.status(200).json(deleted[0]);
});

// Dynamic routes (case-insensitive)
function normalize(str) {
  return str.toLowerCase();
}

// GET /books/author/:authorName
app.get("/books/author/:authorName", (req, res) => {
  const authorName = normalize(req.params.authorName);
  const books = readBooks().filter((b) => normalize(b.author) === authorName);
  if (!books.length) {
    return res
      .status(404)
      .json({ success: false, message: "No books found for this author" });
  }
  res.status(200).json(books);
});

// GET /books/year/:year
app.get("/books/year/:year", (req, res) => {
  const year = parseInt(req.params.year);
  const books = readBooks().filter((b) => b.year === year);
  if (!books.length) {
    return res
      .status(404)
      .json({ success: false, message: "No books found for this year" });
  }
  res.status(200).json(books);
});

// GET /books/search/:keyword
app.get("/books/search/:keyword", (req, res) => {
  const keyword = normalize(req.params.keyword);
  const books = readBooks().filter(
    (b) =>
      normalize(b.title).includes(keyword) ||
      normalize(b.author).includes(keyword)
  );
  if (!books.length) {
    return res
      .status(404)
      .json({ success: false, message: "No books found for this keyword" });
  }
  res.status(200).json(books);
});

// Multiple filters: /books/author/:authorName/year/:year
app.get("/books/author/:authorName/year/:year", (req, res) => {
  const authorName = normalize(req.params.authorName);
  const year = parseInt(req.params.year);
  const books = readBooks().filter(
    (b) => normalize(b.author) === authorName && b.year === year
  );
  if (!books.length) {
    return res.status(404).json({
      success: false,
      message: "No books found for this author and year",
    });
  }
  res.status(200).json(books);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

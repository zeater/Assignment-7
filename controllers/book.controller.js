const Book = require("../models/book.model");

exports.createCollection = async (req, res) => {
  try {
    await Book.createCollection();
    res.json({ ok: 1 });
  } catch (err) {
    res.json(err);
  }
};

exports.testInsert = async (req, res) => {
  const book = await Book.create({
    title: "Test Book"
  });

  res.json(book);
};

const mongoose = require("mongoose");

exports.createAuthor = async (req, res) => {
  const db = mongoose.connection;

  const result = await db.collection("authors").insertOne({
    name: "Author1",
    nationality: "British"
  });

  res.json(result);
};

exports.createCappedLogs = async (req, res) => {
  const db = require("mongoose").connection;

  await db.createCollection("logs", {
    capped: true,
    size: 1024 * 1024   // 1MB
  });

  res.json({ ok: 1 });
};

exports.createIndex = async (req, res) => {
  const db = require("mongoose").connection;

  await db.collection("books").createIndex({
    title: 1
  });

  res.json("index created");
};

exports.insertBook = async (req, res) => {
  const book = await Book.create({
    title: "book 1",
    author: "ali",
    year: 1937,
    genres: ["Fantasy", "Adventure"]
  });

  res.json(book);
};

exports.insertManyBooks = async (req, res) => {
  const books = await Book.insertMany([
    {
      title: "future",
      author: "George Orwell",
      year: 2020,
      genres: ["Science Fiction"]
    },
    {
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      year: 1960,
      genres: ["Classic", "Fiction"]
    },
    {
      title: "Brave New World",
      author: "Aldous Huxley",
      year: 2006,
      genres: ["Dystopian", "Science Fiction"]
    }
  ]);

  res.json(books);
};

exports.insertLog = async (req, res) => {
  const db = require("mongoose").connection;

  const log = await db.collection("logs").insertOne({
    book_id: req.body.book_id,
    action: req.body.action
  });

  res.json(log);
};

exports.updateBookYear = async (req, res) => {
  const updated = await Book.updateOne(
    { title: "future" },   // filter
    { year: 2022 }             // update
  );

  res.json(updated);
};

exports.getBookByTitle = async (req, res) => {
  const title = req.query.title;

  const book = await Book.findOne({
    title: title
  });

  res.json(book);
};

exports.getBooksBetweenYears = async (req, res) => {
  const books = await Book.find({
    year: {
      $gte: 1990,
      $lte: 2010
    }
  });

  res.json(books);
};

exports.getScienceFictionBooks = async (req, res) => {
  const books = await Book.find({
    genres: "Science Fiction"
  });

  res.json(books);
};

exports.skipLimitBooks = async (req, res) => {
  const books = await Book.find()
    .sort({ year: -1 })  // descending
    .skip(2)
    .limit(3);

  res.json(books);
};

exports.getYearIntegerBooks = async (req, res) => {
  const books = await Book.find({
    year: { $type: "int" }
  });

  res.json(books);
};

exports.excludeGenresBooks = async (req, res) => {
  const books = await Book.find({
    genres: {
      $nin: ["Horror", "Science Fiction"]
    }
  });

  res.json(books);
};

exports.deleteBeforeYear = async (req, res) => {
  const year = req.query.year;

  const result = await Book.deleteMany({
    year: { $lt: year }
  });

  res.json(result);
};

exports.aggregateAfter2000 = async (req, res) => {
  const books = await Book.aggregate([
    {
      $match: { year: { $gt: 2000 } }
    },
    {
      $sort: { year: -1 }
    }
  ]);

  res.json(books);
};

exports.aggregateProject = async (req, res) => {
  const books = await Book.aggregate([
    {
      $match: { year: { $gt: 2000 } }
    },
    {
      $project: {
        _id: 0,
        title: 1,
        author: 1,
        year: 1
      }
    }
  ]);

  res.json(books);
};

exports.aggregateUnwind = async (req, res) => {
  const books = await Book.aggregate([
    { $unwind: "$genres" },
    {
      $project: {
        _id: 0,
        title: 1,
        genres: 1
      }
    }
  ]);

  res.json(books);
};

exports.aggregateLookup = async (req, res) => {
  const books = await Book.aggregate([
    {
      $lookup: {
        from: "logs",
        localField: "_id",
        foreignField: "book_id",
        as: "book_details"
      }
    }
  ]);

  res.json(books);
};
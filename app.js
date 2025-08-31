require('dotenv').config();
const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');   // ✅ add this

const app = express();
app.use(express.json());

// ✅ Enable CORS (allow React frontend to talk to backend)
app.use(cors({
  origin: "http://localhost:5173", // frontend URL
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

let collection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db('golang_db'); // Database
    collection = db.collection('movies'); // Collection
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ Failed to connect DB', err);
  }
}
connectDB();

// --- API Routes ---

// Get all movies
app.get('/movies', async (req, res) => {
  try {
    const movies = await collection.find({}).toArray();
    res.json(movies);
  } catch {
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
});

// Get single movie
app.get('/movies/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const movie = await collection.findOne({ id });
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch {
    res.status(500).json({ error: 'Failed to fetch movie' });
  }
});

// Create movie
app.post('/movies', async (req, res) => {
  try {
    const movie = req.body;
    movie.id = Math.floor(Math.random() * 1000000000);
    await collection.insertOne(movie);
    res.status(201).json(movie);
  } catch {
    res.status(500).json({ error: 'Failed to create movie' });
  }
});

// Update movie
app.put('/movies/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const movie = { ...req.body, id };
    const result = await collection.replaceOne({ id }, movie);
    if (result.matchedCount === 0) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch {
    res.status(500).json({ error: 'Failed to update movie' });
  }
});

// Delete movie
app.delete('/movies/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await collection.deleteOne({ id });
    if (result.deletedCount === 0) return res.status(404).json({ error: "Movie not found" });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete movie' });
  }
});

app.listen(process.env.PORT || 8000, () => {
  console.log(`🚀 Server running on port ${process.env.PORT || 8000}`);
});

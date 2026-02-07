const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_API_URL = process.env.SOURCE_MONGO_API_URL || 'test'; // Update with your AJD URI
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'todos_target';

app.use(express.json());
app.use(express.static('public'));

let db;

async function connectDB() {
  const client = new MongoClient(MONGO_API_URL);
  await client.connect();
  db = client.db();
  console.log('Connected to DB');
}

// CRUD endpoints using COLLECTION_NAME

app.get('/api/todos', async (req, res) => {
  const todos = await db.collection(COLLECTION_NAME).find().toArray();
  res.json(todos);
});

app.post('/api/todos', async (req, res) => {
  const todo = { text: req.body.text, completed: false };
  const result = await db.collection(COLLECTION_NAME).insertOne(todo);
  res.json(result.ops ? result.ops[0] : todo);
});

app.put('/api/todos/:id', async (req, res) => {
  const result = await db.collection(COLLECTION_NAME).updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { completed: true } }
  );
  res.json({ modifiedCount: result.modifiedCount });
});

app.delete('/api/todos/:id', async (req, res) => {
  const result = await db.collection(COLLECTION_NAME).deleteOne({ _id: new ObjectId(req.params.id) });
  res.json({ deletedCount: result.deletedCount });
});

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Server listening on port ${PORT}`);
});
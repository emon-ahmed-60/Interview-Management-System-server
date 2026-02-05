const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.mz20f4d.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const database = client.db(process.env.DB_NAME);
    const applicantsCollection = database.collection("applicants");

    // Health check
    app.get("/health", (req, res) => {
      res.send({ status: "ok", time: new Date() });
    });

    // Get all applicants
    app.get("/applicants", async (req, res) => {
      const applicants = await applicantsCollection.find().toArray();
      res.json(applicants);
    });

    // Add new applicant
    app.post("/applicants", async (req, res) => {
      const newApplicant = {
        ...req.body,
        status: "Pending",
        interviewDate: "",
        interviewTime: "",
        marks: "",
        comment: "",
        createdAt: new Date(),
      };
      const result = await applicantsCollection.insertOne(newApplicant);
      res.json(result.ops || newApplicant);
    });

    // Update applicant (any field)
    app.put("/applicants/:id", async (req, res) => {
      const id = req.params.id;
      const updates = { ...req.body };
      const result = await applicantsCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updates },
        { returnDocument: "after" }
      );
      res.json(result.value);
    });

    // Delete applicant
    app.delete("/applicants/:id", async (req, res) => {
      const id = req.params.id;
      const result = await applicantsCollection.deleteOne({ _id: new ObjectId(id) });
      res.json({ deletedCount: result.deletedCount });
    });

  } finally {
    // console.log("MongoDB connected!");
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

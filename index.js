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

    // Get all applicants
    app.get("/applicants", async (req, res) => {
      try {
        const applicants = await applicantsCollection.find().toArray();
        res.send(applicants);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal Server Error" });
      }
    });

    // Add new applicant
    app.post("/applicants", async (req, res) => {
      try {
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
        res.send(result);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal Server Error" });
      }
    });

    // Update applicant (any field)
    app.patch("/applicants/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const updates = {
          $set: req.body,
        };
        const result = await applicantsCollection.updateOne(query, updates);
        res.send(result);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal Server Error" });
      }
    });

    // Delete applicant
    app.delete("/applicants/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await applicantsCollection.deleteOne(query);
        res.send(result);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal Server Error" });
      }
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

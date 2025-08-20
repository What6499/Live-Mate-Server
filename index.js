const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.71tnhep.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection

    const postCollection = client.db("liveMateDB").collection("posts");
    app.get("/", (req, res) => {
      res.send("server running");
    });
    app.get("/featured-posts", async (req, res) => {
      const result = await postCollection.find().limit(6).toArray();
      res.send(result);
    });
    app.get("/browse-listings", async (req, res) => {
      const result = await postCollection.find().toArray();
      res.send(result);
    });
    app.get("/listings/:id", async (req, res) => {
      const { id } = req.params;
      const listing = await postCollection.findOne({ _id: new ObjectId(id) });

      res.send(listing);
    });
    app.put("/listings/:id", async (req, res) => {
      const { id } = req.params;
      const updated = req.body;

      const result = await postCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updated }
      );
      res.send(result);
    });
    app.post("/my-listings", async (req, res) => {
      const { email } = req.body;

      const listings = await postCollection
        .find({ userEmail: email })
        .toArray();
      res.send(listings);
    });

    app.post("/add-to-find-roommate", async (req, res) => {
      const newPost = req.body;
      const result = await postCollection.insertOne(newPost);
      res.send(result);
    });
    app.delete("/listings/:id", async (req, res) => {
      const { id } = req.params;
      const result = await postCollection.deleteOne({ _id: new ObjectId(id) });
      if (result.deletedCount === 1) {
        res.send({ success: true, message: "Listing deleted successfully" });
      }
    });
    app.patch("/details/like/:id", async (req, res) => {
      const updated = req.body;
      const { id } = req.params;
      const result = await postCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updated }
      );
      res.send(result);
    });
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`livemate running on ${port}`);
});

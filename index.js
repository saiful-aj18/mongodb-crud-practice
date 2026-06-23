import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient, ServerApiVersion, ObjectId } from "mongodb";

dotenv.config();

const port = process.env.PORT || 5000;
const app = express();

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://saiful:${process.env.DB_PASS}@cluster0.liwdjha.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    
    await client.connect();
    console.log("MongoDB Connected Successfully!");

    const database = client.db("practiceDB");
    const studentsCollection = database.collection("students");

    app.post("/students", async (req, res) => {
      const student = req.body;
      const result = await studentsCollection.insertOne(student);
      res.send(result);
    });

    app.get("/students", async (req, res) => {
      const department = req.query.department;
      const query = department ? { department } : {};
      const result = await studentsCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/students/:id", async (req, res) => {
      const id = req.params.id;

      const result = await studentsCollection.findOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    app.patch("/students/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;

      const result = await studentsCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: updatedData,
        }
      );

      res.send(result);
    });

    app.delete("/students/:id", async (req, res) => {
      const id = req.params.id;

      const result = await studentsCollection.deleteOne({
        _id: new ObjectId(id),
      });

      res.send(result);
    });

    app.get("/students/search/:name", async (req, res) => {
      const name = req.params.name;

      const result = await studentsCollection.find({ 
        name: { $regex: name, $options: "i" } }).toArray();
      res.send(result);
    });

    app.get("/students/sort/department", async (req, res) => {
      const result = await studentsCollection.find().sort({
         department: 1 }).toArray();
      res.send(result);
    });

    app.put("/students/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;

      const result = await studentsCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: updatedData
        }
      );

      res.send(result);
    });

    

  } catch (error) {
    console.log("Database connection error:", error);
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Server Running...");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

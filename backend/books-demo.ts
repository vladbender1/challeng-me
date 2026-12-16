import express from "express";

const app = express();
app.use(express.json());

function validateBook(body: any): string | null {
  const title = body?.title;
  const pages = body?.pages;

  if (typeof title !== "string" || title.trim() === "") {
    return "title is required";
  }
  if (!Number.isInteger(pages) || pages <= 0) {
    return "pages must be a positive integer";
  }
  return null;
}

app.post("/books", (req, res) => {
  const title = req.body?.title;
  const pages = req.body?.pages;
  const error = validateBook(req.body)
  if (error) {
    res.status(400).json({ error });
  } else {
    res.status(201).json({ id: 1, title: title.trim(), pages: pages });
  }
});
app.get("/", (req, res) => {
  res.send("books demo");
});
app.listen(3001, () => console.log("books на http://localhost:3001"));

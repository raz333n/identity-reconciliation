const express = require("express");
const cors = require("cors");
const identifyRoute = require("./routes/identify");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Identity Reconciliation Service");
});

app.use("/", identifyRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
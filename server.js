require('dotenv').config({ quiet: true });

const express = require('express');

const app = express();
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`HabitForge API listening on port ${port}`);
});

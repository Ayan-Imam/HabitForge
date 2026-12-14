require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

app.listen(port, () => {
  console.log(`HabitForge API listening on port ${port}`);
});


import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = 5173; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from /servicealerts
app.use('/servicealerts', express.static(path.join(__dirname, 'dist')));

// Redirect root to /servicealerts (optional)
app.get('/', (req, res) => {
  res.redirect('/servicealerts');
});

app.listen(port, () => {
//   console.log(`App running at http://<your-ip>:${port}/servicealerts`);
});

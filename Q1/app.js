const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const registerRoutes = require('./routes/registerRoutes');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/', registerRoutes);

// Download route
app.get('/download/:username', (req, res) => {
    const filePath = path.join(__dirname, 'public/uploads', `${req.params.username}-data.json`);
    if (require('fs').existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404).send('File not found');
    }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
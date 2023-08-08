const express = require('express');
const http = require('http');
const cors = require('cors')

const port = 3000;

const app = express();
app.use('/', express.static(__dirname));
app.use(cors())
const server = http.createServer(app);

server.listen(port, () => console.log(`Server started on port localhost:${port}`));

const express = require('express');
const app = express();

const args = process.argv.slice(2);


const NICK = args[0];
const PORT = args[1];

app.use(express.json());

app.route('/:port/A')
    .get((req, res) => {
        res.json({ Nick: NICK, Method: 'GET' });
    })
    .post((req, res) => {
        res.json({ Nick: NICK, Method: 'POST' });
    })
    .put((req, res) => {
        res.json({ Nick: NICK, Method: 'PUT' });
    })
    .delete((req, res) => {
        res.json({ Nick: NICK, Method: 'DELETE' });
    });

app.listen(PORT, () => {
    console.log(`Server ${NICK} listening on port ${PORT}`);
});
const express = require('express')
const path = require('path')
const studentRoutes = require('../Routes/Routes')


const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true })); 


app.use('/students', studentRoutes);
app.engine('html', require('ejs').renderFile);
app.set('view engine', 'html');
app.set('views', path.join(__dirname, '../View'));



app.get('/', (req, res)=>
{
    res.redirect('/students');
})



app.listen(3000, ()=> console.log("now listening on http://localhost:3000"));
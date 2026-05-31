const { error } = require('console');
const { Cipheriv } = require('crypto');
const express = require('express')
const {engine} = require('express-handlebars');
const fs = require('fs')
const path = require('path')

const app = express();
const PORT = 3000;

const dataFilePath = path.join(__dirname, 'data', 'phonebook.json');

app.engine('hbs', engine({
  extname: 'hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  partialsDir: path.join(__dirname, 'views', 'partials'),
  helpers: {
    cancelButton: function (url) {
      return `<a href="${url}" class="btn-cancel">Отказаться</a>`;
    }
  }
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')))
app.use(express.urlencoded({extended: true}))
app.use(express.json())


function readFile()
{
    const raw = fs.readFileSync(dataFilePath);
        return JSON.parse(raw);
}

function writeFile(data)
{
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 4));
}

function getNextId(data) {
  return data.length ? Math.max(...data.map(item => item.id)) + 1 : 1;
}


app.get('/', (req,res)=>
{
    const contacts = readFile();
    res.render('index', {contacts})
})

app.get('/Add', (req, res) => {
  const contacts = readFile();
  res.render('add', { contacts });
});


app.get('/Update', (req, res) => {
  const id = parseInt(req.query.id);
  console.log(id);
  const contacts = readFile();
  const contact = contacts.find(c => Number(c.id) == Number(id));
  if (!contact) {
    return res.redirect('/');
  }
  res.render('update', { contact, contacts });
});


app.post('/Add', (req,res)=>
{
    const {name, phone} = req.body;
    if(name == String("") || phone == Number(""))
    {
        return res.status(400).json({error: "Empty data transfered"})
    }
    const contacts = readFile();
    const newId = getNextId(contacts);
    contacts.push({id: newId, name, phone});
    writeFile(contacts);
    res.redirect('/');
});

app.post('/Update', (req,res)=>
{
    console.log(req.body)
    const contacts = readFile();
    const {id, name, phone} = req.body;
    const index = contacts.findIndex(c=> Number(c.id) == Number(id))
    contacts[index]= {id: id, name: name, phone: phone};
    writeFile(contacts);
    res.redirect('/')
})


app.post('/delete', (req, res) => {
    console.log('Delete body:', req.body);
    const contacts = readFile();
    const { id } = req.body;
    const newContacts = contacts.filter(c => c.id != id);
    writeFile(newContacts);
    res.redirect('/');
});

app.listen(PORT, ()=>
{
    console.log(`Now listening http://localhost:${PORT}`)
})
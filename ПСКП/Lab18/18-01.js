const { Sequelize } = require('sequelize');
const http = require('http');
const sequelize = new Sequelize('MAA_PDB', 'MAA', '1111', {
    dialect: 'oracle',
    host: 'localhost',
    port: 1522,

    dialectOptions: {
        connectString: 'localhost:1522/MAA_PDB',
    },

    pool: {
        max: 5,
        min: 0,
        idle: 10000
    },

    logging: false
});
const Model = Sequelize.Model;




let sendResponse = (response, p) => {
  
  response.writeHead(200, {'Content-Type':'application/json'});
  response.end(JSON.stringify(p));
}


function Initialize(sequelize) {

    const Faculty = class extends Model { };
    const Pulpit = class extends Model { };
    const Teacher = class extends Model { };
    const Subject = class extends Model { };
    const Auditorium_type = class extends Model { };
    const Auditorium = class extends Model { };


    Faculty.init(
        {
            FACULTY: { type: Sequelize.STRING, allowNull: false, primaryKey: true },
            FACULTY_NAME: { type: Sequelize.STRING, allowNull: false }
        },
        {
            sequelize, modelName: 'FACULTY',  tableName: 'FACULTY',  timestamps: false
        });

    Pulpit.init(
        {
            PULPIT: {type: Sequelize.STRING, allowNull: false, primaryKey: true},
            PULPIT_NAME: { type: Sequelize.STRING, allowNull: false},
            FACULTY: { type: Sequelize.STRING, allowNull: false,
                        references: {model: Faculty, key: 'FACULTY'}
            }
        },
        {
            sequelize, modelName: 'PULPIT', tableName: 'PULPIT', timestamps: false
        }
    );

    Teacher.init(
        {
            TEACHER: {type: Sequelize.STRING, allowNull: false, primaryKey: true},
            TEACHER_NAME: { type: Sequelize.STRING, allowNull: false},
            PULPIT: { type: Sequelize.STRING, allowNull: false,
                        references: {model: Pulpit, key: 'PULPIT'}
            }
        },
        {
            sequelize, modelName: 'TEACHER', tableName: 'TEACHER', timestamps: false
        }
    );

    Subject.init(
        {
            SUBJECT: {type: Sequelize.STRING, allowNull: false, primaryKey: true},
            SUBJECT_NAME: { type: Sequelize.STRING, allowNull: false},
            PULPIT: { type: Sequelize.STRING, allowNull: false,
                        references: {model: Pulpit, key: 'PULPIT'}
            }
        },
        {
            sequelize, modelName: 'SUBJECT', tableName: 'SUBJECT', timestamps: false
        }
    );

    Auditorium_type.init(
        {
            AUDITORIUM_TYPE: {type: Sequelize.STRING, allowNull: false, primaryKey: true},
            AUDITORIUM_TYPENAME: { type: Sequelize.STRING, allowNull: false}
        },
        {
            sequelize, modelName: 'AUDITORIUM_TYPE', tableName: 'AUDITORIUM_TYPE', timestamps: false
        }
    );

    Auditorium.init(
        {
            AUDITORIUM: {type: Sequelize.STRING, allowNull: false, primaryKey: true},
            AUDITORIUM_NAME: { type: Sequelize.STRING, allowNull: false},
            AUDITORIUM_CAPACITY: { type: Sequelize.INTEGER, allowNull: false},
            AUDITORIUM_TYPE: { type: Sequelize.STRING, allowNull: false,
                        references: {model: Auditorium_type, key: 'AUDITORIUM_TYPE'}
            }
        },
        {
            sequelize, modelName: 'AUDITORIUM', tableName: 'AUDITORIUM', timestamps: false
        }
    );


    Subject.belongsTo(Pulpit, { foreignKey: 'PULPIT', as: 'FACULTY_PULPITS' });
    Pulpit.hasMany(Subject, { foreignKey: 'PULPIT', as: 'Subjects' });
    
    Pulpit.belongsTo(Faculty, { foreignKey: 'FACULTY', as: 'Faculty' });
    Faculty.hasMany(Pulpit, { foreignKey: 'FACULTY', as: 'Pulpits' });


    return {Faculty, Pulpit, Teacher, Subject, Auditorium_type, Auditorium};
}

const { Faculty, Pulpit, Teacher, Subject, Auditorium_type, Auditorium } = Initialize(sequelize);

const PORT = 3000;







let server = http.createServer((request, response) => {


    let json = '';
    request.on("data", chunk => json += chunk);
    

    request.on('end', async ()=>
    {
        console.log(request.method, request.url);
        try{
             if(request.method === 'GET' && request.url === '/api/faculties'){
        sendResponse(response, await Faculty.findAll());
        return;
    }

    if(request.method === 'GET' && request.url === '/api/pulpits'){
        sendResponse(response, await Pulpit.findAll());
        return;
    }

    if(request.method === 'GET' && request.url === '/api/subjects'){
        sendResponse(response, await Subject.findAll(
            {
                include: [
                    {model: Pulpit, as:'FACULTY_PULPITS', required:true}
                ]
            }
        ));
        return;
    }

    if(request.method === 'GET' && request.url === '/api/auditoriumstypes'){
        sendResponse(response, await Auditorium_type.findAll());
        return;
    }

    if(request.method === 'GET' && request.url === '/api/auditoriums'){
        sendResponse(response, await Auditorium.findAll());
        return;
    }



    if(['POST','PUT'].includes(request.method)){
        let body='';
        request.on('data', chunk => body+=chunk);
        await new Promise(resolve => request.on('end', resolve));
        request.body = JSON.parse(body || '{}');
    }



    if(request.method==='POST' && request.url==='/api/faculties'){
        sendResponse(response, await Faculty.create(request.body));
        return;
    }

    if(request.method==='POST' && request.url==='/api/pulpits'){
        sendResponse(response, await Pulpit.create(request.body));
        return;
    }

    if(request.method==='POST' && request.url==='/api/subjects'){
        sendResponse(response, await Subject.create(request.body));
        return;
    }

    if(request.method==='POST' && request.url==='/api/auditoriumstypes'){
        sendResponse(response, await Auditorium_type.create(request.body));
        return;
    }

    if(request.method==='POST' && request.url==='/api/auditoriums'){
        sendResponse(response, await Auditorium.create(request.body));
        return;
    }



    if(request.method==='PUT' && request.url==='/api/faculties'){
        await Faculty.update(request.body,{where:{FACULTY:request.body.FACULTY}});
        sendResponse(response, await Faculty.findByPk(request.body.FACULTY));
        return;
    }

    if(request.method==='PUT' && request.url==='/api/pulpits'){
        await Pulpit.update(request.body,{where:{PULPIT:request.body.PULPIT}});
        sendResponse(response, await Pulpit.findByPk(request.body.PULPIT));
        return;
    }

    if(request.method==='PUT' && request.url==='/api/subjects'){
        await Subject.update(request.body,{where:{SUBJECT:request.body.SUBJECT}});
        sendResponse(response, await Subject.findByPk(request.body.SUBJECT));
        return;
    }

    if(request.method==='PUT' && request.url==='/api/auditoriumstypes'){
        await Auditorium_type.update(request.body,{
            where:{AUDITORIUM_TYPE:request.body.AUDITORIUM_TYPE}
        });
        sendResponse(response,
            await Auditorium_type.findByPk(request.body.AUDITORIUM_TYPE)
        );
        return;
    }

    if(request.method==='PUT' && request.url==='/api/auditoriums'){
        await Auditorium.update(request.body,{
            where:{AUDITORIUM:request.body.AUDITORIUM}
        });
        sendResponse(response,
            await Auditorium.findByPk(request.body.AUDITORIUM)
        );
        return;
    }


    if(request.method==='DELETE' && request.url.startsWith('/api/faculties/')){
        const id = decodeURIComponent(request.url.split('/')[3]);
        const obj = await Faculty.findByPk(id);
        await Faculty.destroy({where:{FACULTY:id}});
        sendResponse(response,obj);
        return;
    }

    if(request.method==='DELETE' && request.url.startsWith('/api/pulpits/')){
        const id = decodeURIComponent(request.url.split('/')[3]);
        const obj = await Pulpit.findByPk(id);
        await Pulpit.destroy({where:{PULPIT:id}});
        sendResponse(response,obj);
        return;
    }

    if(request.method==='DELETE' && request.url.startsWith('/api/subjects/')){
        const id = decodeURIComponent(request.url.split('/')[3]);
        const obj = await Subject.findByPk(id);
        await Subject.destroy({where:{SUBJECT:id}});
        sendResponse(response,obj);
        return;
    }

    if(request.method==='DELETE' && request.url.startsWith('/api/auditoriumtypes/')){
        const id = decodeURIComponent(request.url.split('/')[3]);
        const obj = await Auditorium_type.findByPk(id);
        await Auditorium_type.destroy({where:{AUDITORIUM_TYPE:id}});
        sendResponse(response,obj);
        return;
    }

    if(request.method==='DELETE' && request.url.startsWith('/api/auditoriums/')){
        const id = decodeURIComponent(request.url.split('/')[3]);
        const obj = await Auditorium.findByPk(id);
        await Auditorium.destroy({where:{AUDITORIUM:id}});
        sendResponse(response,obj);
        return;
    }
        }
        catch(e){
      response.writeHead(500,{'Content-Type':'application/json'});
      response.end(JSON.stringify({error:e.message}));
  }
    })
   


  
});


sequelize.authenticate()
.then(()=>{
  console.log('connected'); 
  server.listen(PORT, () =>{
    console.log(`Server running at http://localhost:${PORT}`);
})
})
.catch((e) => {
  console.log(e)
})

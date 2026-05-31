const ST = require('../Model/Models')

const MainController = 
{
    getRenderStudents: (req,res)=>
    {
        try{
        const STList = ST.getAllStudents();
        console.log(req.method, req.path)
        console.log(JSON.stringify(STList))
        return res.render('index', { students: STList });
        }
        catch(err)
        {
            console.log(err)
        }
    },

    getStudents: (req,res)=>
    {
        const STList = ST.getAllStudents();
        if(!STList) return res.status(404).json({ error: `Not found. Could not find a student with id ${id}` }) ;
        else 
        {
            console.log(req.method, req.path)
            console.log(JSON.stringify(STList, null, 2))
            return res.json(STList);
        }
    },

    getStudent: (req,res)=>
    {
        const StudentId = Number(req.params.id);
        const student = ST.getStudent(StudentId);
        if(!student) return res.status(404).json({ error: `Not found. Could not find a student with id ${id}` }) ;
        else
        {
            console.log(req.method, req.path)
            console.log(JSON.stringify(student))
            return res.json(student);
        }
        
    },

    postStudent: (req,res)=>
    {

        const STList = ST.getAllStudents();

        const {StudentId, StudentName, StudentGroup} = req.body;
        
        if(!StudentId || !StudentName || !StudentGroup || typeof StudentName !== 'string'){return res.status(400).json({ error: "Bad request. Payload or its fields are invalid" });}
        else if(STList.find(St=> St.StudentId == StudentId))
            {
                return res.status(409).json({error: "Student already exists"})
            }
        else
        {   
            
            const bingus = ST.postStudent(StudentId, StudentName, StudentGroup)
            console.log(req.method, req.path)
            console.log(JSON.stringify(bingus))
            return res.json(bingus);
        }
        
    },

    putStudent: (req,res)=>
    {
        const StudentId = Number(req.params.id);
        const {StudentName, StudentGroup} = req.body;
        if(!StudentId || !StudentName || !StudentGroup || typeof StudentName !== 'string'){return res.status(400).json({ error: "Bad request. Payload or its fields are invalid" });}
        else
        {
            const bingus = ST.updateStudent(StudentId, StudentName, StudentGroup) 
            console.log(req.method, req.path)
            console.log(JSON.stringify(bingus))
            return res.json(bingus);
        }
    },

    deleteStudent: (req,res)=>
    {
        const StudentId = Number(req.params.id);
        const bingus = ST.deleteStudent(StudentId);
         if(!bingus) return res.status(404).json({ error: `Not found. Could not find a student with id ${id}` }) ;
        
        console.log(req.method, req.path)
        console.log(JSON.stringify(bingus))
        return res.json(bingus);
    }
}

module.exports = MainController;
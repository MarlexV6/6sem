const fs = require('fs');
const { STATUS_CODES } = require('http');
const path = require('path')

const pathDir = path.join(__dirname, '../static/studentsList.json')

if (!fs.existsSync(path.dirname(pathDir))) {
    fs.mkdirSync(path.dirname(pathDir));
}


if (!fs.existsSync(pathDir)) {
    fs.writeFileSync(pathDir, JSON.stringify([]));
}

class Students
{
    static getAllStudents()
    {
        const data = fs.readFileSync(pathDir)
        return JSON.parse(data);
    }

    static getStudent(id)
    {
        const students = this.getAllStudents();
        return students.find(student => student.StudentId == id);
    }

    static postStudent(id, name, group)
    {
        const students = this.getAllStudents();
        
        
        const NewStudent = 
        {
            StudentId: id,
            StudentName: name,
            StudentGroup: group
        };


        
        
        students.push(NewStudent);
        fs.writeFileSync(pathDir, JSON.stringify(students, null, 2));
        return NewStudent;
    }

    static updateStudent(id, name, group)
    {
        const students = this.getAllStudents();
        const studentIndex = students.findIndex(s => s.StudentId == id);
        console.log(studentIndex);
        const updateStudent =
        {
            StudentId: id,
            StudentName: name,
            StudentGroup: group
        }

        students[studentIndex]=updateStudent;
        fs.writeFileSync(pathDir, JSON.stringify(students, null, 2));
        return updateStudent;
    }

    static deleteStudent(id)
    {
        let students = this.getAllStudents();
        let student = students.find(s => s.StudentId == id);
        if(!student) return;
        console.log(student);
        students = students.filter(user => user.StudentId != id)
        fs.writeFileSync(pathDir, JSON.stringify(students, null, 2));
        return student;
    }
}

module.exports = Students;
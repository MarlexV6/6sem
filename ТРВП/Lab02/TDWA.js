let http = require('http')
let express = require('express');
const app = express()
let JSON_BUFFER = {};

let PORT = 40000;
function action(act, x, y)
{

    switch(act)
    {
        case "add": return x + y;
        case "sub": return x - y;
        case "mul": return x * y;
        case "div": return x / y;
        default: return 0;
    }
}

app.use(express.json());

app.get("/NGINX-test", async(request,response)=>
{
    try{
         if(Object.keys(JSON_BUFFER).length==0){
            return response.status(404).json({error:"Request not found on server"});
        }

        let result = {op:JSON_BUFFER.op,x:JSON_BUFFER.x,y:JSON_BUFFER.y,result:action(JSON_BUFFER.op,JSON_BUFFER.x,JSON_BUFFER.y)};
        response.setHeader('content-type', 'application/json');
        console.log("Got operation successfully. Operation: ", result.op, " Result: ", result.result);
        return response.status(200).json(result);
    }
  
    catch(err)
    {
        console.error(err)
    }
});



app.put("/NGINX-test", async(request,response)=>
{
    try{
         if(Object.keys(JSON_BUFFER).length==0){
            return response.status(404).json({error:"Request not found on server"});
        }

        let body = request.body;
        Object.assign(JSON_BUFFER,body);

        response.setHeader('content-type', 'application/json');
        console.log("Changed JSON_BUFFER successfully: ", JSON_BUFFER);
        return response.status(200).json(JSON_BUFFER);
    }
  
    catch(err)
    {
        console.error(err)
    }
});



app.post("/NGINX-test", async(request,response)=>
{
    try{
         if(Object.keys(JSON_BUFFER)!=0){
            return response.status(409).json({error:"JSON request already present on server"});
        }

        let bod = request.body;
         if(!bod||typeof(bod)!='object'){
            return res.status(400).json({error:"Payload was empty or of an invalid format"});
        }
        if(typeof(bod.op)!='string'||typeof(bod.x)!='number'||typeof(bod.y)!='number'){
            return res.status(400).json({error:"Invalid request fields"});
        }

        Object.assign(JSON_BUFFER, bod);
        console.log("JSON_BUFFER posted successfully:", JSON_BUFFER);
    
        response.setHeader('content-type', 'application/json');

        return response.status(200).json(JSON_BUFFER);
    }
  
    catch(err)
    {
        console.error(err)
    }
});

app.delete("/NGINX-test", async(request,response)=>
{
    try
    {
        if(Object.keys(JSON_BUFFER).length==0){
            return response.status(404).json({error:"Request not found on server"});
        }

        JSON_BUFFER = {};
        console.log("JSON_BUFFER after DELETE: ",JSON_BUFFER);

        return response.status(200).end();
    }
    catch(err)
    {
        console.error(err)
    }
})

app.listen(PORT, ()=>
console.log(`Now listening to server on http://localhost:${PORT}`))


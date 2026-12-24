const express=require("express");
const Jack=require("./jack");
const app=express();
app.use(express.json());
app.use(express.static("."));

app.get("/jack",(req,res)=>res.json(Jack));
app.get("/jack/walk",(req,res)=>res.json(Jack.walk(4)));
app.get("/jack/joke",(req,res)=>res.json({joke:Jack.joke()}));
app.post("/jack/talk",(req,res)=>res.json(Jack.talk(req.body.message||"")));
app.post("/jack/room",(req,res)=>res.json(Jack.room(req.body||{})));
app.post("/jack/process",(req,res)=>{
  try{res.json({pass:true,output:new Function(req.body.code)()});}
  catch(e){res.json({pass:false,error:e.message});}
});
app.get("/jack", ...);
app.get("/jack/talk", ...);
app.get("/jack/walk", ...);
app.get("/jack/joke", ...);
app.get("/jack/process",(req,res)=>{
  const m=String(req.query.code||"").match(/^\s*(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*$/);
  if(!m) return res.json({error:"Use math like 2+2"});
  const a=+m[1], b=+m[3];
  const result={"+":a+b,"-":a-b,"*":a*b,"/":b?a/b:null}[m[2]];
  res.json({code:req.query.code,result});
});
app.get("/jack/process",(req,res)=>{try{res.json({code:req.query.code,result:eval(req.query.code)})}catch(e){res.json({error:String(e)})}});
app.get("/jack/process",(req,res)=>{
  const m=String(req.query.code||"").match(/^\s*(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*$/);
  if(!m) return res.json({error:"Use math like 2+2"});
  const a=+m[1], b=+m[3];
  const result={"+":a+b,"-":a-b,"*":a*b,"/":b?a/b:null}[m[2]];
  res.json({code:req.query.code,result});
});
app.listen(process.env.PORT || 3000, () => console.log("Jack deployed"));
app.listen(process.env.PORT||3000,()=>console.log("Jack deployed"));
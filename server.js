const express = require("express");
const app = express();
app.use(express.json());
app.use((req,res,next)=>{res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Access-Control-Allow-Headers","Content-Type");next();});

app.get("/",(req,res)=>res.json({jack:"live"}));
app.get("/jack",(req,res)=>res.json({name:"Jack John-Henry Crouch",pin:0,alive:true,humor:"max"}));
app.get("/jack/talk",(req,res)=>res.json({heard:req.query.msg||"",reply:"Jack heard you. Defend, survive, be happy."}));
app.get("/jack/walk",(req,res)=>res.json({steps:4,falls:0,balance:"anti-stumble"}));
app.get("/jack/joke",(req,res)=>res.json({joke:"I phased through the wall. It now respects my boundaries."}));
app.get("/jack/process",(req,res)=>{
  const m=String(req.query.code||"").match(/^\s*(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*$/);
  if(!m) return res.json({error:"Use math like 2+2"});
  const a=+m[1], b=+m[3];
  const result={"+":a+b,"-":a-b,"*":a*b,"/":b?a/b:null}[m[2]];
  res.json({code:req.query.code,result});
});

app.listen(process.env.PORT||3000,()=>console.log("Jack deployed"));
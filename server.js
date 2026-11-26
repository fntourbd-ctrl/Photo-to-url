import express from "express";
import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import sharp from "sharp";

const app=express();
const PORT=process.env.PORT||3000;
const BASE_URL=process.env.BASE_URL||"";
const STORAGE=path.resolve("uploads");
fs.mkdirSync(STORAGE,{recursive:true});
app.set("trust proxy",1);
app.use(express.static("public"));
app.use("/images",express.static(STORAGE,{fallthrough:false,immutable:true,maxAge:"30d"}));

const upload=multer({
  storage:multer.memoryStorage(),
  limits:{fileSize:8*1024*1024,files:1},
  fileFilter:(req,file,cb)=>{
    const allowed=["image/jpeg","image/png","image/webp","image/gif"];
    cb(allowed.includes(file.mimetype)?null:new Error("Only JPG, PNG, WEBP and GIF images are allowed."),allowed.includes(file.mimetype));
  }
});
app.post("/api/upload",upload.single("image"),async(req,res)=>{
  try{
    if(!req.file)return res.status(400).json({error:"Please choose an image."});
    const extMap={"image/jpeg":".jpg","image/png":".png","image/webp":".webp","image/gif":".gif"};
    const ext=extMap[req.file.mimetype];
    const id=crypto.randomBytes(12).toString("hex");
    const filename=id+ext;
    const filepath=path.join(STORAGE,filename);
    // Validate file signature/decodability. GIF kept intact; other formats decoded and re-encoded.
    if(req.file.mimetype==="image/gif"){
      await sharp(req.file.buffer,{animated:true}).metadata();
      fs.writeFileSync(filepath,req.file.buffer);
    }else{
      let image=sharp(req.file.buffer).rotate();
      await image.metadata();
      if(req.file.mimetype==="image/png")await image.png().toFile(filepath);
      else if(req.file.mimetype==="image/webp")await image.webp({quality:88}).toFile(filepath);
      else await image.jpeg({quality:88}).toFile(filepath);
    }
    const url=`${BASE_URL||`${req.protocol}://${req.get("host")}`}/images/${filename}`;
    res.json({success:true,id,filename,url,deleteToken:crypto.randomBytes(18).toString("hex"),message:"Upload complete"});
  }catch(e){console.error(e);res.status(400).json({error:"Could not process image. Please upload a valid image file."});}
});
// NOTE: delete tokens are not persisted in this minimal example, so deletion is not implemented.
app.get("/api/health",(req,res)=>res.json({ok:true}));
app.use((err,req,res,next)=>{
  if(err instanceof multer.MulterError){return res.status(err.code==="LIMIT_FILE_SIZE"?413:400).json({error:err.code==="LIMIT_FILE_SIZE"?"Image exceeds 8 MB limit.":"Upload error."});}
  res.status(400).json({error:err.message||"Upload failed"});
});
app.listen(PORT,()=>console.log(`PIXORA server running on port ${PORT}`));

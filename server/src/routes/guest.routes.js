const router = require("express").Router();
const Guest = require("../models/Guest");
const slugify = value => value.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
router.get("/", async (_req,res,next) => { try { res.json({success:true,data:await Guest.find().sort({createdAt:-1})}); } catch(e){next(e);} });
router.post("/", async (req,res,next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) return res.status(400).json({success:false,message:"Vui lòng nhập tên khách mời"});
    const base = slugify(name) || "khach-moi";
    let slug = base, n = 1;
    while (await Guest.exists({slug})) slug = `${base}-${++n}`;
    const guest = await Guest.create({name,slug});
    res.status(201).json({success:true,data:guest});
  } catch(e){next(e);}
});
router.delete("/:id", async (req,res,next) => { try { await Guest.findByIdAndDelete(req.params.id); res.json({success:true}); } catch(e){next(e);} });
module.exports = router;

const router = require("express").Router();
const Wish = require("../models/Wish");
router.get("/", async (_req,res,next) => { try { res.json({success:true,data:await Wish.find().sort({createdAt:-1}).limit(300)}); } catch(e){next(e);} });
router.post("/", async (req,res,next) => {
  try {
    const guestName = typeof req.body.guestName === "string" ? req.body.guestName.trim() : "";
    const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (!guestName) return res.status(400).json({success:false,message:"Thiếu tên khách mời"});
    if (message.length < 2 || message.length > 1000) return res.status(400).json({success:false,message:"Lời chúc phải từ 2 đến 1000 ký tự"});
    const wish = await Wish.create({guestName,message});
    res.status(201).json({success:true,data:wish});
  } catch(e){next(e);}
});
router.delete("/:id", async (req,res,next) => { try { await Wish.findByIdAndDelete(req.params.id); res.json({success:true}); } catch(e){next(e);} });
module.exports = router;

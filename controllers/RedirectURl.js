import { URLs } from "../models/url.js";

export const RedirectURL= async (req,res) => {
    const {shortId}=req.params;
    try {
         const reUrls = await URLs.find({shortId:shortId});
         const elements = reUrls[0];
         res.redirect(elements.longUrl);
    }
      catch (error) {
             res.status(500).json({
                ok:false,
                err:error,
             });
    }
};
import { URLs } from "../models/url.js";
import { setCache,getCache } from "../utils/redis.js";

export const RedirectURL= async (req,res) => {
    const {shortId}=req.params;
    try {
        const cacheUrl = await getCache(shortId);
          if(cacheUrl){
            res.redirect(cacheUrl);
            return;
          }
         const reUrls = await URLs.find({shortId:shortId});
         const elements = reUrls[0];
         await setCache(shortId, elements.longUrl);
         res.redirect(elements.longUrl);
    }
      catch (error) {
        console.log(error);
             res.status(500).json({
                ok:false,
                err:error,
             });
    }
};
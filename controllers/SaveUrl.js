import { URLs } from "../models/url.js";
import { generateShortId } from "../utils/Keys.js";


export const SaveUrl = async (req,res) => {
    const {longUrl} = req.body;
    try {
        const shortId= generateShortId(7);
        const newUrl = new URLs({longUrl:longUrl, shortId:shortId});
        await  newUrl.save();
        const proto = (req.get("x-forwarded-proto") || req.protocol).split(",")[0].trim();
        const shortUrl = `${proto}://${req.get("host")}/${shortId}`;
        res.status(200).json({
            ok:true,
            shortUrl:shortUrl,
        })    ;
    } 
    catch (error) {
        res.status(500).json({
            ok:false,
            error:error,
        })
    }
    
}

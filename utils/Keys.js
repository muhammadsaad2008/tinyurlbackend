import { nanoid } from "nanoid";

export const generateShortId =(Length)=>{
    return nanoid(Length)
}
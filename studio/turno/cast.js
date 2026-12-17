import {clerk} from "../../personaggi/commessi/model.js";
import {clerk as hell} from "../hell/model.js";
export const clerks = scene => [0,1,2,3].map(i=>(i===1?hell:clerk)(i,scene));

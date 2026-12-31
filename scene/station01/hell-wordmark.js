// Shared HELL'S wordmark; equal 28-unit stems and 56-unit baseline widths for both Ls.
// The first L retains the approved trident above its stem.
import {trident} from "./hell-trident.js";
export const hellGlyphs=[
 ["M66 103 H94 V154 H143 V103 H171 V232 H143 V180 H94 V232 H66Z",-230,66],
 ["M190 103 H280 V128 H218 V153 H270 V178 H218 V207 H280 V232 H190Z",-116,190],
 [trident+"V205 H355 V232Z",0,313],
 ["M408 103 H436 V205 H464 V232 H408Z",51,408],
 ["M0 123 L20 103 H105 V129 H30 V153 H85 L105 173 V212 L85 232 H0 V206 H75 V180 H20 L0 160Z",132,0],
 ["M0 109 H13 V139 H0Z",114,0]
];
export function drawHellWordmark(ctx,width,height,color="#d71920",padding=.035){
 ctx.save();ctx.translate(width/2,height*(padding));ctx.scale(width*(1-2*padding)/492,height*(1-2*padding)/232);ctx.translate(-3.5,0);
 ctx.fillStyle=color;
 for(const [d,o,x] of hellGlyphs){ctx.save();ctx.translate(o-x,0);ctx.fill(new Path2D(d));ctx.restore();}
 ctx.restore();
}

// Keep the original label fonts on small props. Reduce just the E–L gap.
export function hellCaption(ctx,text,x,y,max=Infinity){
 const a=ctx.measureText("HE").width,b=ctx.measureText(text.slice(2)).width;
 const lead=a-ctx.measureText("E").width*.075, width=lead+b;
 ctx.save();ctx.translate(x,y);ctx.scale(Math.min(1,max/width),1);
 ctx.textAlign="left";ctx.fillText("HE",-width/2,0);
 ctx.fillText(text.slice(2),lead-width/2,0);ctx.restore();
}

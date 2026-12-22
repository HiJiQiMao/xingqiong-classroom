// Derive the comparison crop from the transparent apparatus and its annotations, before painting
// the floor. A tall object, a zoomed view or a label may extend well outside a centered 4:5 slice.
export function comparisonRows(pixels,width,height){
 const full={top:0,height}
 if(!width||height<=Math.ceil(.8*width)||pixels.length!==width*height*4)return full
 const stride=width*4
 function visible(y){const end=stride*(y+1);for(let i=y*stride+3;i<end;i+=4)if(pixels[i]>2)return true;return false}
 let first=0,last=height-1
 while(first<height&&!visible(first))first++
 if(first>=height)return full
 while(last>first&&!visible(last))last--
 const pad=Math.max(6,Math.round(width*.035))
 const rows=Math.min(height,Math.max(Math.ceil(.8*width),last-first+1+2*pad))
 return {top:Math.min(height-rows,Math.max(0,Math.floor((first+last+1-rows)/2))),height:rows}
}

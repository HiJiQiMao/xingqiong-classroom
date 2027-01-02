// ImageBitmap has its own Y orientation. The original Three.js texture uses
// flipY=true, no alpha premultiplication and no conversion of the source pixels.
// Hold the full-size decoded source for context re-use only as long as the dialog.
export function classroomImages(signal){
  const alive=new Set();
  signal.addEventListener('abort',()=>{for(const im of alive) im.close();alive.clear()},{once:true});
  return async function decode(uri,normal){
    if(signal.aborted) return null;
    if(uri && typeof createImageBitmap==='function' && typeof Uint8Array.fromBase64==='function'){
      const header=/^data:(image\/(?:jpeg|webp|png));base64,/.exec(uri);
      if(header)try{
        const bytes=Uint8Array.fromBase64(uri.slice(header[0].length));
        const image=await createImageBitmap(new Blob([bytes],{type:header[1]}),{
          imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'
        });
        if(signal.aborted){image.close();return null}
        if(image.width && image.height){alive.add(image);return image}
        image.close();
      }catch{/* Unsupported image format/options. Use the edition's DOM decoder. */}
    }
    return signal.aborted?null:normal();
  };
}

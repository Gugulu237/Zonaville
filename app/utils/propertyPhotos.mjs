export const PHOTO_BUCKET='marketplace-property-photos'
export async function preparePropertyPhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw new Error('Unsupported image')
 const bitmap=await createImageBitmap(file)
 try{
  if(bitmap.width<1||bitmap.height<1||bitmap.width*bitmap.height>60_000_000)throw new Error('Invalid dimensions')
  const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable')
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image conversion failed')),'image/jpeg',0.85))
  if(blob.size>5242880)throw new Error('Image too large')
  return blob
 }finally{bitmap.close()}
}

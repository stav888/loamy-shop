self.onmessage=async e=>{
  const {id,url,nominalW,jobs}=e.data;
  try{
    const r=await fetch(url,{mode:'cors'});
    const b=await createImageBitmap(await r.blob());
    const k=b.width/nominalW;
    for(const j of jobs){
      const [l,t,r2,b2]=j.box, w=Math.max(1,Math.round(j.w)), h=Math.max(1,Math.round(j.h));
      const c=new OffscreenCanvas(w,h), x=c.getContext('2d');
      x.imageSmoothingQuality='high';
      x.drawImage(b,l*k,t*k,(r2-l)*k,(b2-t)*k,0,0,w,h);
      const bm=c.transferToImageBitmap();
      self.postMessage({id,key:j.key,bm},[bm]);
    }
    self.postMessage({id,done:true});
  }catch(err){self.postMessage({id,error:String(err)})}
};

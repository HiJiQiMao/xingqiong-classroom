// Inverse orthographic projection. The same normals drive light and texture lookup.
// The master maps are local assets credited in public/credits.txt. No network code.
;(()=>{
  function sampler(day,night,cloud,makeCanvas){
    const tau=Math.PI*2,wrap=(x,n)=>(x%n+n)%n
    const tex=[day,night,cloud].map(img=>{
      const {width:w,height:h}=img,s=makeCanvas(w,h),g=s.getContext('2d',{willReadFrequently:true})
      g.drawImage(img,0,0);return {w,h,p:g.getImageData(0,0,w,h).data}
    })
    const [sun,city,vapor]=tex
    const {min,max,sin,cos,sqrt,asin,atan2,PI}=Math
    const halfMaps=sun.w===2*city.w&&sun.h===2*city.h&&vapor.w===city.w&&vapor.h===city.h
    let size=0,surface,ctx,out,mesh,cachePitch,cacheHeading,last=''
    return (c,{cx,cy,r,heading,pitch,latitude,illumination,clouds,solarLongitude=0})=>{
      const density=max(1,c.getTransform?.().a||1),n=Math.ceil(r*2*density)
      if(size!==n){
        size=n;surface=makeCanvas(n,n);ctx=surface.getContext('2d');out=ctx.createImageData(n,n)
        // Camera geometry is constant during a horizontal drag. Rows cache their valid disc bounds.
        mesh={length:new Float32Array(n*n),longitude:new Float32Array(n*n),slope:new Float32Array(n*n),atmos:new Float32Array(n*n),
          row:new Int32Array(n*n),start:new Int32Array(n),end:new Int32Array(n),u:new Float64Array(n)};cachePitch=null
        for(let k=0;k<n;k++)mesh.u[k]=(k+.5)*2/n-1
        for(let j=0;j<n;j++){
          const v=1-(j+.5)*2/n,radius=sqrt(max(0,1-v*v)),l=Math.ceil((1-radius)*n/2-.5),h=Math.floor((1+radius)*n/2-.5)
          mesh.start[j]=l;mesh.end[j]=h
          for(let k=l;k<=h;k++){
            const u=mesh.u[k],z=sqrt(max(0,1-u*u-v*v)),edge=1-z
            mesh.length[j*n+k]=z;mesh.atmos[j*n+k]=edge*edge*edge
          }
        }
      }
      const {length,longitude,slope,atmos,row,start,end}=mesh
      const sp=sin(pitch),cp=cos(pitch),sh=sin(heading-solarLongitude),ch=cos(heading-solarLongitude)
      if(cachePitch!==pitch){
        // Mirrored points share latitude. Convert the unrounded angular offset to both
        // texture columns before Float32 storage to keep the same per-pixel sampling.
        const half=Math.floor(n/2)
        for(let j=0;j<n;j++){
          const v=1-(j+.5)*2/n,vc=v*cp,vs=v*sp
          for(let k=half,a=j*n+k,m=j*n+n-1-k;k<=end[j];k++,a++,m--){
            const w=length[a],z=w*cp-vs,sy=w*sp+vc
            const phi=asin(max(-1,min(1,sy))),offset=atan2(mesh.u[k],z)/tau
            longitude[m]=(.5-offset)*sun.w;longitude[a]=(.5+offset)*sun.w
            row[m]=row[a]=min(sun.h-1,max(0,(.5-phi/PI)*sun.h|0));slope[m]=slope[a]=sy
          }
        }
        cachePitch=pitch;last=''
      }
      const lighting=`${latitude}/${illumination}/${clouds}/${solarLongitude}`
      if(last!==lighting||cacheHeading!==heading){
        const dest=out.data,day=sun.p,night=city.p,cloud=vapor.p,sl=sin(latitude),cl=cos(latitude)
        const dx=city.w/sun.w,dy=city.h/sun.h,vx=vapor.w/sun.w,vy=vapor.h/sun.h,offset=wrap(heading/tau,1)*sun.w
        const sw=sun.w,cw=city.w,vw=vapor.w
        for(let j=0;j<n;j++){
          const v=1-(j+.5)*2/n
          for(let k=start[j],a=j*n+k;k<=end[j];k++,a++){
            const b=4*a,y=row[a],u=mesh.u[k],z=length[a]*cp-v*sp
            let x=(longitude[a]+offset)|0;if(x>=sw)x-=sw
            const m=(y*sw+x)*4,dot=(z*ch-u*sh)*cl+slope[a]*sl
            const blend=illumination?min(1,max(0,dot*7+.46)):1
            const rim=atmos[a],nm=halfMaps?4*((y>>1)*cw+(x>>1)):4*((y*dy|0)*cw+(x*dx|0))
            if(blend===0){
              dest[b]=night[nm]*1.08+35*.13+rim*62
              dest[b+1]=night[nm+1]*1.08+104*.13+rim*113
              dest[b+2]=night[nm+2]*1.08+221*.13+rim*152
            }else{
              const dayGain=blend*(illumination?.48+.71*sqrt(max(0,dot)):1.12)
              const cm=halfMaps?nm:4*((y*vy|0)*vw+(x*vx|0))
              const haze=clouds?cloud[cm]*.63:0
              if(blend===1){
                dest[b]=(day[m]+haze)*dayGain+rim*62
                dest[b+1]=(day[m+1]+haze)*dayGain+rim*113
                dest[b+2]=(day[m+2]+haze)*dayGain+rim*152
              }else{
                const nightGain=(1-blend)*1.08,dark=(1-blend)*.13
                dest[b]=(day[m]+haze)*dayGain+night[nm]*nightGain+35*dark+rim*62
                dest[b+1]=(day[m+1]+haze)*dayGain+night[nm+1]*nightGain+104*dark+rim*113
                dest[b+2]=(day[m+2]+haze)*dayGain+night[nm+2]*nightGain+221*dark+rim*152
              }
            }
            dest[b+3]=255
          }
        }
        ctx.putImageData(out,0,0);last=lighting;cacheHeading=heading
      }
      c.drawImage(surface,cx-r,cy-r,2*r,2*r)
    }
  }
  const files=['earth','2k_earth_nightmap','2k_earth_clouds']
  async function prepare(){
    if(typeof Image==='undefined')return null
    const images=await Promise.all(files.map(async key=>{
      const image=new Image();image.src=window.orbitMaps?.[key]||`../public/textures6/${key}.webp`;await image.decode();return image
    }))
    return sampler(...images,(width,height)=>{const s=document.createElement('canvas');s.width=width;s.height=height;return s})
  }
  window.OrbitEarth={sampler,prepare}
})()

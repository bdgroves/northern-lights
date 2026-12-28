import json,sys
H="""window.RR=async(o)=>{black=0;fadeTo=0;fly=null;T=o.t;ta=o.ta??600;eyeT=eye=o.eye??0;photo=o.photo??0;showUs=o.us??1;if(mode!==(o.mode||'relive'))ui(o.mode||'relive');
 if(o.space){orb={az:190,el:40,r:1100,c:[-60,-20],...o.space};Object.assign(cam,spaceCam(orb),{space:1})}else{const s=await loadStop(o.k||'thingvellir');placeUs(s);stop=s;cam.space=0;hd=o.hd*D2;el=o.el*D2;setGround(s,hd,el)}
 cam.fov=o.fov||(cam.space?46:innerWidth/innerHeight<1?74:58);sizeUp();stepsA=o.steps||stepsA;prevM=null;let r;for(let i=0;i<(o.n||7);i++){ta+=.05;r=draw(T,ta,false)}if(o.names!==undefined){names=o.names;marks()}labels(r);say(o.cap&&o.cap[0],o.cap&&o.cap[1]);document.querySelector('#cap').style.transition='none';gl.finish();document.querySelector('#h-c').textContent=hm(T);document.querySelector('#intro').hidden=o.mode!=='intro';return[r.dir.uA,r.dir.uSt,r.dir.uN].map(v=>+v.toFixed(2))};0"""
def run(shots,size='768x432',cols=2,out='/tmp/c1.jpg',pr=1,q=88):
    import subprocess
    from PIL import Image
    J=[{"js":H}]+[{"js":f"RR({json.dumps(o)})","out":f"/tmp/z{i}.png"} for i,o in enumerate(shots)]; json.dump(J,open('/tmp/j.json','w'))
    r=subprocess.run(['node','/home/claude/ice/shot.js','/tmp/j.json',size,str(pr)],capture_output=True,text=True,timeout=580); print('\n'.join(l for l in (r.stdout+r.stderr).split('\n') if 'ReadPixels' not in l and 'ERR_FAILED' not in l))
    I=[Image.open(f'/tmp/z{i}.png').convert('RGB') for i in range(len(shots))]; w,h=I[0].size; R=(len(I)+cols-1)//cols; o=Image.new('RGB',(w*cols,h*R))
    for i,im in enumerate(I): o.paste(im,(w*(i%cols),h*(i//cols)))
    o.save(out,quality=q)

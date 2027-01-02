import glob,numpy as np,cv2,onnxruntime as o,time,sys
F={'day':'gcx92q','open':'tb5ugl','night':'p2helj','out':'dbtjdu','clean':'uze3lr','bare':'d3qhu7','old':'jja4ob'}
so=o.SessionOptions();so.intra_op_num_threads=2;s=o.InferenceSession('/home/claude/sr/x2.onnx',so)
for n,k in F.items():
    im=cv2.imread(glob.glob(f'/tmp/claude-tool-results/**/*-{k}-*.jpg',recursive=True)[0]);im=im[:818];cv2.imwrite(n+'-1.png',im)
    x=(im[...,::-1].astype(np.float32)/255);h,w=x.shape[:2];T=208;P=16;out=np.zeros((h*2,w*2,3),np.float32);t=time.time();pad=np.pad(x,((P,P+T),(P,P+T),(0,0)),'reflect')
    for y in range(0,h,T):
        for xx in range(0,w,T):
            p=pad[y:y+T+2*P,xx:xx+T+2*P].transpose(2,0,1)[None];r=s.run(None,{'input':p})[0][0].transpose(1,2,0)[2*P:-2*P,2*P:-2*P]
            hh=min(2*T,2*h-2*y);ww=min(2*T,2*w-2*xx);out[2*y:2*y+hh,2*xx:2*xx+ww]=r[:hh,:ww]
    # 質感が消えすぎないよう、元の写真を少し混ぜる
    base=cv2.resize(x,(w*2,h*2),interpolation=cv2.INTER_CUBIC);o2=np.clip(out*.8+base*.2,0,1);cv2.imwrite(n+'.png',(o2[...,::-1]*255).round().astype(np.uint8));print(n,im.shape,round(time.time()-t),flush=True)

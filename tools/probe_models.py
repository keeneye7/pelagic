"""Create fixed test vectors for CPU and real WebGL inference checks.

Run after exporting both shaders. The fixture contains no input imagery.
"""
from train_light import np, json, run, published, ROOT, sha256
from train_surface import SIZE as SURFACE, response


def main():
    seed = np.random.default_rng(18025)
    out = {}
    for field, count in (('relight',16),('surface',20)):
        path = ROOT/'src'/(field+'Weights.js')
        w=published(path) if count==16 else published(path,SURFACE)
        x=seed.random((96,count),dtype=np.float32)
        if count==20:
            x[:,:12]=x[:,:12]*2-1
            x[:,-4]=x[:,-4]*1.2-.6
        else:
            x[:,:4] *= .54
            x[:32,4:12] *= .12
        x[:count]=np.eye(count,dtype='f')
        x[count]=0
        x[count+1]=1
        x=np.round(x*1024)/1024
        y=run(x,w)[-1]
        if count==16:
            y=np.clip(y,0,1)
            y[x[:,4]+x[:,8]==0]=0
        else:
            y,_=response(np.zeros((len(x),24),dtype='f'),y)
        out[field]=dict(hash=sha256(path.read_bytes()).hexdigest(),
                        cases=[[i.tolist(),o.tolist()] for i,o in zip(x,y)])
    path=ROOT/'tests'/'model-vectors.json'
    path.write_text(json.dumps(out,separators=(',',':'))+'\n')


if __name__=='__main__':
    main()

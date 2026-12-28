"""Pelagic jersey deformation bake. See README.md for input revisions.

Runs the authors' PyTorch NeDO learned optimizer on CPU. Only node gradients,
forces, attachment constraints and projection are specific to this garment.
The runtime receives normal displacement samples, not the network weights.
"""
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import types
import numpy as np
import torch
from bake import SOURCE, OUT, write_arrays

# The top-level package imports the CUDA solver. Its network and history
# modules are standalone PyTorch, sufficient for this CPU baking pipeline.
def cpu_solver():
    where = SOURCE/'nedo'/'nedo'
    for name in ('pelagic_nedo','pelagic_nedo.nn'):
        sys.modules[name] = types.ModuleType(name)
        sys.modules[name].__path__ = []
    for name in ('state','nn.network'):
        filename = where/(name.replace('.', '/')+'.py')
        spec = importlib.util.spec_from_file_location('pelagic_nedo.'+name,filename)
        module = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = module
        spec.loader.exec_module(module)
    weight = where.parent/'checkpoints'/'2026-12-08.pt'
    assert hashlib.sha256(weight.read_bytes()).hexdigest() == '5df65e05d5b5f9247aa3b35abc78bd22505d395375afcaa14f8263476f85762a'
    state = torch.load(weight, map_location='cpu', weights_only=True)
    net = module.LearnedOptimizer(**state['config']['network'])
    net.load_state_dict(state['network'], strict=True)
    return net.eval(), module.MeshGraph

U, V, FRAMES, ITER = 32, 21, 32, 16
def surface(key):
    buf = (OUT/'body.bin').read_bytes()
    offset = 8 + int.from_bytes(buf[4:8], 'little')
    dtype, shape, pos = json.loads(buf[8:offset])[key+'.chest']
    a = np.frombuffer(buf,dtype,count=np.prod(shape),offset=offset+pos).reshape(shape)
    return torch.tensor(a,dtype=torch.float32)*1e-5

def edges():
    grid = torch.arange(U*V).reshape(V,U)
    # Springs on warp, weft, bias and opposite vertices of a hinge.
    edge, stiff = [], []
    for dy, dx, k in [(0,1,39.), (1,0,44.), (1,1,9.), (1,-1,9.), (0,2,2.6), (2,0,2.8)]:
        a = grid[:V-dy].ravel()
        b = grid[dy:].roll(dx,1).ravel()
        edge.append(torch.stack([a,b]))
        stiff.append(torch.full((len(a),),k))
    return torch.cat(edge, dim=1), torch.cat(stiff)

@torch.inference_mode()
def bake(net,graph_cls,key,cut):
    jacket, crop, tank = cut == 'shell', cut == 'crop', cut == 'tank'
    edge,k = edges()
    ai,bi = edge
    grid = torch.arange(U*V)
    phase = (grid%U).float()*2*torch.pi/U
    height = (grid//U).float()/(V-1)
    pin = (height==0)|(height==1)
    sel = k>8
    graph = graph_cls.build(torch.cat([edge[:,sel],edge.flip(0)[:,sel]],dim=1),len(grid))
    normal = torch.stack([torch.sin(phase),torch.zeros_like(phase),torch.cos(phase)],-1)
    up = normal*0;up[:,1]=1
    mesh = surface(key)[18:37] if crop else surface(key)[5:36]
    r = torch.nn.functional.interpolate(mesh[None,None],size=(V,U),mode='bilinear',align_corners=True).flatten()
    span = .215 if crop else .361
    base = normal*(r[:,None]+(.007 if jacket else .0017))+up*height[:,None]*span
    if tank:
        # A long, close fitting racerback with some ease at the waist.
        # Pin the armholes and keep both shoulders under tension.
        y = .119+span*height
        x = base[:,0].abs()
        behind = (base[:,2] > .013)
        taper = ((y-.332)/.126).clamp(0,1)
        taper = taper*taper*(3-2*taper)
        opening = .188+(torch.where(behind,.055,.128)-.188)*taper
        pin |= (x>opening-.004) | ((y>.407)&(~behind)&(x<.052))
        pin |= y<.131
    if crop:
        # Pin the underband, neckline and the edges of both armholes.
        # The back of the top narrows to a Y between the shoulder blades.
        y = .256+span*height
        x = base[:,0].abs()
        behind = base[:,2] > .017
        pinch = ((y-.337)/.14).clamp(0,1)
        taper = pinch*pinch*(3-2*pinch)
        opening = .208 + (torch.where(behind,.049,.132)-.208)*taper
        pin |= (x>opening-.004) | ((y>.421)&(~behind)&(x<.043))
        pin |= y<.276
    slack = (.013 if jacket else .0016 if crop else .004)*(.8+.32*torch.cos(phase[ai]))
    if tank:
        slack += .015 * torch.exp(-((height[ai]-.253)/.173)**2)
    rest = torch.linalg.norm(base[ai]-base[bi],dim=1)*(1+slack)
    # Implicit inertia, anisotropic tethering and elastic stretch gradients.
    def gradient(p, forecast, wind):
        delta = p[ai]-p[bi]
        length = torch.linalg.norm(delta,dim=-1).clamp_min(.0001)
        spring = delta*(k*(1-rest/length))[:,None]
        offset = p-base
        tangential = offset-normal*(offset*normal).sum(1)[:,None]
        grad = .152*(p-forecast)+(1.32 if jacket else 3.52 if crop else 2.4)*offset+4.8*tangential-wind
        return grad.index_add(0,ai,spring).index_add(0,bi,-spring)
    def constrain(p):
        d=p-base
        normal_dist=(d*normal).sum(1,keepdim=True)
        # Project onto the garment's stand-off envelope. Deliberately no
        # claims about general self-contact or multi-layer collisions.
        radial=normal_dist.clamp(-.0012,.019 if jacket else .005 if crop else .011)
        d=d-normal*normal_dist
        p=base+normal*radial+d*.007/torch.linalg.norm(d,dim=1,keepdim=True).clamp_min(.007)
        return torch.where(pin[:,None],base,p)
    p=base.clone()
    previous=p.clone()
    output, ratios=[],[]
    for frame in range(3*FRAMES):
        time=2*torch.pi*(frame%FRAMES)/FRAMES
        # Attached side panels shear with alternating shoulder load. A
        # travelling pressure field models the slipstream across the back.
        load=torch.sin(phase)*np.sin(time)*height
        suction=.44+.28*torch.cos(phase)
        pulse=.54*torch.sin(18*height+3*phase-2*time)+.34*torch.sin(28*height-5*phase-3*time)
        wind=normal*(.0083 if jacket else .0054)*(suction+pulse+.46*load)[:,None]
        wind+=up*(.005*load-.0014)[:,None]
        if tank:
            fold = torch.exp(-((height-.247)/.207)**2)
            wave = 54*height+1.09*torch.sin(phase*3)+.82*torch.cos(phase*2+time)
            wind+=normal*((.008*torch.sin(wave)+.0016)*fold)[:,None]
        forecast=p+.73*(p-previous)
        previous=p
        p=constrain(forecast)
        hist=net.initial_history(p[None])
        for iteration in range(ITER):
            grad=gradient(p,forecast,wind)
            if iteration==0:first=torch.linalg.norm(grad[~pin])
            update,hist=net(gradient=grad[None],history=hist,pinned=pin,graph=graph)
            new=constrain(p+update[0])
            hist.last_update=(new-p)[None]
            hist.log_scale.clamp_(max=-4.2)
            p=new
        if frame>=2*FRAMES:
            ratios.append(float(torch.linalg.norm(gradient(p,forecast,wind)[~pin])/first))
            output.append(((p-base)*normal).sum(-1).reshape(V,U).numpy())
    result=np.stack(output)
    title=key+'.'+cut
    assert np.isfinite(result).all() and np.max(np.abs(result[:,[0,-1]]))==0
    seam=np.std(result[0]-result[-1])
    print(title,'median residual fraction',round(float(np.median(ratios)),4),
          'mm [min,max,temporal std,wrap std]',np.round(np.array([result.min(),result.max(),result.std(0).mean(),seam])*1000,4),flush=True)
    return title,np.rint(result*1000000).astype('<i2')

if __name__=='__main__':
    torch.set_num_threads(2)
    net,graph_cls=cpu_solver()
    print('NeDO parameters',sum(p.numel() for p in net.parameters()),flush=True)
    out=dict(bake(net,graph_cls,key,cut) for key in ('male','female')
             for cut in ('jersey','crop','tank','shell'))
    write_arrays(OUT/'cloth.bin',out)

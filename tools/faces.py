"""Faces of people who do not exist. Needs, in src/face: gf (a clone of TencentARC/GFPGAN, Apache 2.0) and sg.pth (StyleGAN2_512_Cmul1_FFHQ_B12G4_scratch_800k.pth from its releases)."""
import os, sys, types, math, pickle, torch, numpy as np, cv2, collections
torch.set_num_threads(2)
m = types.ModuleType('basicsr'); a = types.ModuleType('basicsr.archs'); au = types.ModuleType('basicsr.archs.arch_util'); u = types.ModuleType('basicsr.utils'); rg = types.ModuleType('basicsr.utils.registry')
au.default_init_weights = lambda *x, **k: None
class Reg:
    def register(s): return lambda c: c
rg.ARCH_REGISTRY = Reg()
for n, x in {'basicsr': m, 'basicsr.archs': a, 'basicsr.archs.arch_util': au, 'basicsr.utils': u, 'basicsr.utils.registry': rg}.items(): sys.modules[n] = x
import importlib.util as il
D = os.path.join(os.environ.get('PANO_DIR', '../src/'), 'face/'); sp = il.spec_from_file_location('sgc', D + 'gf/gfpgan/archs/stylegan2_clean_arch.py'); sg = il.module_from_spec(sp); sp.loader.exec_module(sg)
F = torch.nn.functional; K1 = torch.tensor([1., 3., 3., 1.]); K = K1[:, None] * K1[None]; K = K / K.sum() * 4
def blur(x, up, p0, p1):
    b, c, h, w = x.shape
    if up > 1: y = x.new_zeros(b, c, h * up, w * up); y[:, :, ::up, ::up] = x; x = y
    return F.conv2d(F.pad(x, (p0, p1, p0, p1)).reshape(b * c, 1, x.shape[2] + p0 + p1, x.shape[3] + p0 + p1), K[None, None]).reshape(b, c, x.shape[2] + p0 + p1 - 3, x.shape[3] + p0 + p1 - 3)
def mconv(s, x, style):
    b, c, h, w = x.shape; st = s.modulation(style).view(b, 1, c, 1, 1); W = s.weight * st
    if s.demodulate: W = W * torch.rsqrt(W.pow(2).sum([2, 3, 4]) + s.eps).view(b, s.out_channels, 1, 1, 1)
    if s.sample_mode == 'upsample':
        out = F.conv_transpose2d(x.view(1, b * c, h, w), W.transpose(1, 2).reshape(b * c, s.out_channels, s.kernel_size, s.kernel_size), stride=2, padding=0, groups=b); return blur(out.view(b, s.out_channels, *out.shape[2:]), 1, 1, 1)
    out = F.conv2d(x.view(1, b * c, h, w), W.view(b * s.out_channels, c, s.kernel_size, s.kernel_size), padding=s.padding, groups=b); return out.view(b, s.out_channels, *out.shape[2:])
def rgb(s, x, style, skip=None):
    out = s.modulated_conv(x, style) + s.bias
    return out if skip is None else out + (blur(skip, 2, 2, 1) if s.upsample else skip)
sg.ModulatedConv2d.forward = mconv; sg.ToRGB.forward = rgb
OK = {('torch._utils', '_rebuild_tensor_v2'), ('torch', 'FloatStorage'), ('collections', 'OrderedDict'), ('torch', 'LongStorage'), ('torch._utils', '_rebuild_tensor')}
class Safe(pickle.Unpickler):
    def find_class(s, mod, name):
        if (mod, name) not in OK: raise pickle.UnpicklingError(f'refused {mod}.{name}')
        return super().find_class(mod, name)
pm = types.ModuleType('safe_pickle'); pm.Unpickler = Safe; pm.load = lambda f, **k: Safe(f, **k).load(); pm.loads = pickle.loads
def net():
    d = torch.load(D + 'sg.pth', map_location='cpu', weights_only=False, pickle_module=pm); d = d.get('params_ema', d)
    src = open(D + 'gf/scripts/convert_gfpganv_to_clean.py').read(); src = src[src.index('def modify'):src.index("if __name__")]; ns = {'math': math, 'torch': torch}; exec(src, ns)
    cm = 1 if d['style_convs.10.modulated_conv.weight' if 'style_convs.10.modulated_conv.weight' in d else 'to_rgb1.modulated_conv.weight'].shape[2] < 512 else 2
    out = ns['modify_checkpoint']({'stylegan_decoder.' + k: v for k, v in d.items()}, {}); out = {k[len('stylegan_decoder.'):]: v for k, v in out.items()}
    for c in (1, 2):
        G = sg.StyleGAN2GeneratorClean(512, 512, 8, c)
        try: r = G.load_state_dict(out, strict=False); print('mult', c, 'missing', r.missing_keys[:4], 'extra', r.unexpected_keys[:4]); return G.eval()
        except RuntimeError as e: err = e
    raise err
G = net()
with torch.no_grad(): torch.manual_seed(1); MEAN = G.style_mlp(torch.randn(8192, 512)).mean(0, keepdim=True)
def w(seed, psi=.72): 
    with torch.no_grad(): return MEAN + psi * (G.style_mlp(torch.from_numpy(np.random.default_rng(seed).normal(0, 1, (1, 512)).astype(np.float32))) - MEAN)
def img(ws, seed=0):
    """ws: one latent, or 16 (one per layer)"""
    torch.manual_seed(seed)
    with torch.no_grad():
        l = ws if ws.dim() == 3 else ws.unsqueeze(1).repeat(1, 16, 1); y, _ = G([l], input_is_latent=True)
    return ((y[0].permute(1, 2, 0).numpy()[:, :, ::-1] * .5 + .5).clip(0, 1) * 255).astype(np.uint8)
def mix(a, b, layers):
    l = a.unsqueeze(1).repeat(1, 16, 1)
    for i in layers: l[:, i] = b
    return l
AGE = torch.from_numpy(np.load(D + 'age.npy')) if os.path.exists(D + 'age.npy') else None
def aged(seed, psi, k=0):
    """the same person, k steps older (or younger). One step is roughly five years in a grown-up and a lot more in a teenager"""
    return w(seed, psi) + k * AGE if k else w(seed, psi)

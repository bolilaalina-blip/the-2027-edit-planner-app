"""Reads a rendered frame, cleans each light with Open Image Denoise, and mixes the lights."""
import ctypes as C, glob, numpy as np, OpenEXR, os
d = glob.glob(os.path.dirname(os.path.abspath(__file__)) + '/oidn/oidn-*/lib')[0]
for n in ('libtbb.so.12', 'libOpenImageDenoise_core.so.2.3.3'): C.CDLL(f'{d}/{n}', mode=C.RTLD_GLOBAL)
L = C.CDLL(f'{d}/libOpenImageDenoise.so.2')
V = C.c_void_p
L.oidnNewDevice.restype = V; L.oidnNewFilter.restype = V; L.oidnNewFilter.argtypes = [V, C.c_char_p]
L.oidnCommitDevice.argtypes = [V]; L.oidnCommitFilter.argtypes = [V]; L.oidnExecuteFilter.argtypes = [V]; L.oidnReleaseFilter.argtypes = [V]
L.oidnSetSharedFilterImage.argtypes = [V, C.c_char_p, V, C.c_int, C.c_size_t, C.c_size_t, C.c_size_t, C.c_size_t, C.c_size_t]
L.oidnSetFilterBool.argtypes = [V, C.c_char_p, C.c_bool]
L.oidnGetDeviceError.argtypes = [V, C.POINTER(C.c_char_p)]; L.oidnGetDeviceError.restype = C.c_int
dev = L.oidnNewDevice(0); L.oidnCommitDevice(dev)
def clean(img, alb=None, nor=None):
    h, w = img.shape[:2]; img = np.ascontiguousarray(img, np.float32); out = np.empty_like(img); f = L.oidnNewFilter(dev, b'RT')
    for n, a in (('color', img), ('albedo', alb), ('normal', nor), ('output', out)):
        if a is not None: L.oidnSetSharedFilterImage(f, n.encode(), a.ctypes.data, 3, w, h, 0, 0, 0)
    L.oidnSetFilterBool(f, b'hdr', True); L.oidnCommitFilter(f); L.oidnExecuteFilter(f)
    m = C.c_char_p()
    if L.oidnGetDeviceError(dev, C.byref(m)): raise RuntimeError(m.value)
    L.oidnReleaseFilter(f); return out
def load(path):
    ch = {k: v for p in OpenEXR.File(path).parts for k, v in p.channels.items()}
    get = lambda n: np.ascontiguousarray(ch['ViewLayer.' + n].pixels[..., :3], np.float32)
    alb = get('Denoising Albedo') + get('Denoising Specular Albedo'); alb = np.ascontiguousarray(np.clip(alb, 0, 1))
    nor = np.ascontiguousarray(np.stack([ch[f'ViewLayer.Denoising Normal.{a}'].pixels for a in 'XYZ'], -1).astype(np.float32))
    return {k: clean(get('Combined_' + k), alb, nor) for k in ('room', 'candle', 'screen', 'fairy')}
def tone(x):  # soft shoulder, like film
    a = np.maximum(x, 0); y = a * (2.51 * a * .62 + .03) / (a * (2.43 * a * .62 + .59) + .14) * 1.02
    return np.clip(y, 0, 1) ** (1 / 2.2)

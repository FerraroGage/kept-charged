"""The wall panel off somebody's hallway, in Blender: python3 panel.py. pip install bpy first."""
import os, sys, math; sys.argv = ["x", "none"]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import *; import props as Q
Q.OUT = os.path.join(HERE, "../phones/rook/"); os.makedirs(Q.OUT, exist_ok=True)
def panel(lit):
    P = mat("plastic", (.50, .475, .415), .46, bump=.12, scale=1300, dust=.42, var=.10); S = mat("side", (.44, .42, .36), .5, dust=.5); G = mat("glass", (.003, .003, .004), .04); K = mat("k", (.05, .05, .05), .6)
    card("body", .1180, .1860, .0095, .0130, P, S); g = card("screen", .1060, .1590, .0040, .0012, G, G); g.location = (0, .0060, .0066)
    s = card("slot", .0260, .0016, .0007, .0006, K, K); s.location = (0, -.0845, .0066); l = card("led", .0022, .0022, .0010, .0008, mat("led", (.05, .22, .10), .3), K); l.location = (.0480, -.0845, .0066)
for name, w, h, sc in (("worn", 936, 1476, .1180 / .93), ("body", 380, 560, .150)):
    clear(w, h, 48, True); world((.75, .82, 1), .10); area((-.22, .24, .40), (0, 0, 0), .22, .95, (1, .93, .82)); area((.30, -.1, .3), (0, 0, 0), .2, .16, (.8, .9, 1)); area((0, .03, .7), (0, 0, 0), .5, .22)
    panel(0); c = camera((0, 0, .6), (0, .00001, 0), 14); c.data.type = "ORTHO"; c.data.sensor_fit = "HORIZONTAL"; c.data.ortho_scale = sc; shoot(name)

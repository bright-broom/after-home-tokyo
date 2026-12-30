exec(open('house.py').read());exec(open('views.py').read())
V('h');shot('/tmp/blend-check.png',480,346,8)
bpy.ops.wm.save_as_mainfile(filepath=__import__('os').path.abspath('house.blend'),compress=True)

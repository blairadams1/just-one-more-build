"""Run inside the edited Dev.blend to refresh the browser asset."""
import bpy,base64,pathlib
here=pathlib.Path(bpy.data.filepath).parent
asset=here/'Dev.glb'
bpy.ops.export_scene.gltf(filepath=str(asset),export_format='GLB',export_cameras=False,export_lights=False,export_animations=False,export_vertex_color='ACTIVE',export_extras=True,export_apply=True,export_yup=True)
(here/'model.js').write_text('export default "'+base64.b64encode(asset.read_bytes()).decode()+'";\n')

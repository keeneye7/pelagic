// SPDX-License-Identifier: MIT
// Smaller runtime copies of the independent 12 s study. Keep the source
// names here for the local packer. No requests go to a texture service.
export const plates=Object.freeze({
  gravel:['asphalt_02.jpg',1024,92],
  pebbles:['asphalt_02_nor_gl.jpg',768,90],
  litter:['forest_leaves_03.jpg',512,84],
  bark:['jolcham_oak_bark_01.jpg',512,87],
  leaves:['oak.png',1024,88],
  lichen:['concrete_moss.jpg',512,86],
  stone:['wet_mossy_concrete_wall.jpg',512,85]
})
export const platePath=name=>'art/wayside-'+name+'.webp'

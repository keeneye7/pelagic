// Compact command vocabulary for the native Metal driver. Fixed calls have a
// generated bounds-checked decoder. 'f' is IEEE float, 'i' is a 32-bit word,
// 'r' resolves a resource name, 'o' is a bound-buffer offset.
export const fixed={
  activeTexture:'i',bindBuffer:'ir',bindBufferBase:'iir',bindRenderbuffer:'ir',bindTexture:'ir',
  bindVertexArray:'r',blendColor:'ffff',blendEquation:'i',blendEquationSeparate:'ii',blendFunc:'ii',
  blendFuncSeparate:'iiii',blitFramebuffer:'iiiiiiiiii',clear:'i',clearColor:'ffff',clearDepth:'f',
  clearStencil:'i',colorMask:'iiii',copyTexSubImage2D:'iiiiiiii',copyTexSubImage3D:'iiiiiiiii',
  cullFace:'i',deleteProgram:'i',depthFunc:'i',depthMask:'i',disable:'i',disableVertexAttribArray:'i',
  drawArrays:'iii',drawArraysInstanced:'iiii',drawElements:'iiio',drawElementsInstanced:'iiioi',
  enable:'i',enableVertexAttribArray:'i',framebufferRenderbuffer:'iiir',framebufferTexture2D:'iiiri',
  framebufferTextureLayer:'iirii',frontFace:'i',generateMipmap:'i',lineWidth:'f',pixelStorei:'ii',
  polygonOffset:'ff',readBuffer:'i',renderbufferStorage:'iiii',renderbufferStorageMultisample:'iiiii',
  anisotropyLimit:'i',linkShaderPair:'ii',framebufferTexture2DMS:'iiirii',scissor:'iiii',stencilFunc:'iii',stencilMask:'i',stencilOp:'iii',texParameterf:'iif',texParameteri:'iii',
  texStorage2D:'iiiii',texStorage3D:'iiiiii',useProgram:'i',vertexAttribDivisor:'ii',
  vertexAttribIPointer:'iiiio',vertexAttribPointer:'iiiiio',viewport:'iiii'
}
export const resources=['Buffer','Texture','Framebuffer','VertexArray','Renderbuffer']
export const vectors={}
for(const type of ['f','i','ui']){
  for(let i=1;i<=4;i++){
    fixed['uniform'+i+type]='i'+(type==='f'?'f':'i').repeat(i)
    vectors['uniform'+i+type+'v']=i
  }
}
for(let i=2;i<=4;i++)vectors['uniformMatrix'+i+'fv']=i*i
for(let i=1;i<=4;i++)fixed['vertexAttrib'+i+'f']='i'+'f'.repeat(i)
const special=['bindFramebuffer','bufferData','bufferSubData','drawBuffers','invalidateFramebuffer',
  'texImage2D','texSubImage2D','texImage3D','texSubImage3D','clearBufferiv','clearBufferuiv',
  'bindStrands','moveStrands','bindSuit','moveSuit','motionFrame','bundledMap']
const names=[...Object.keys(fixed),...Object.keys(vectors),...resources.flatMap(k=>['create'+k,'delete'+k]),...special]
export const op=Object.fromEntries(names.map((name,i)=>[name,i+1]))

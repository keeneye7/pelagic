// The studio, the rider and offline exporters need a complete rig immediately.
// Background subjects can run the very same steps a few at a time.
export function assemble(steps){
  let part
  do part=steps.next()
  while(!part.done)
  return part.value
}

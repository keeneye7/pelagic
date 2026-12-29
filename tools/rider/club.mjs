// Use only the game's original, fictional roster. Run in the development
// library on localhost with no trainer. Restore the current unsaved draft.
// The callback decides where to save each WebP, no service is contacted.
import {club} from '../../src/formation.js'
import {starterByName} from '../../src/wardrobe.js'
import {choices} from '../../src/fit.js'
import {capture,makeThumb} from '../../src/characterCard.js'

// Keep the roster and the model picker reproducible in one run.
export async function clubCards(lab,save){
  if(!lab?.room||lab.trainer.device||lab.trainer.connected)throw Error('Open the unpaired development studio')
  const {room,g,fixed}=lab,before=g.hero.profile
  lab.fixed=true
  try{
    for(const member of club()){
      g.hero.configure(member.fit)
      room.dirty=true
      room.frame()
      const image=makeThumb(room,136,150)
      if(lab.shaderError||g.ren.getContext().getError())throw Error('Cannot draw club rider '+member.id)
      const blob=await new Promise(resolve=>image.toBlob(resolve,'image/webp',.915))
      if(!blob||blob.type!=='image/webp')throw Error('WebP unavailable')
      await save('club-'+member.id+'.webp',blob)
    }
    const finishes={aero:'pearl',summit:'reef',gravel:'titanium',arch:'cobalt',
      hardtail:'titanium',linkage:'reef',coil:'flare'}
    const base=starterByName('san').fit
    for(const family of ['bike','mtb'])for(const id of choices[family]){
      if(!finishes[id])throw Error('Expected a sample finish for '+id)
      g.hero.configure({...base,[family]:id,paint:finishes[id]})
      const image=capture(room,snap=>snap(family,Math.PI/2,288,174,'live',2))
      const blob=await new Promise(resolve=>image.toBlob(resolve,'image/webp',.97))
      if(!blob||blob.type!=='image/webp'||lab.shaderError||g.ren.getContext().getError())
        throw Error('Cannot draw bicycle '+id)
      await save('frame-'+id+'.webp',blob)
    }
  }finally{
    g.hero.configure(before);room.dirty=true;room.frame()
    lab.fixed=fixed
  }
}

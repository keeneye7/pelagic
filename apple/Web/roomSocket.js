// A WebSocket-like adapter for the signed local page. A fresh generation
// guards against callbacks from a socket closed during room changes.
let generation=0
export function nativeRoomSocket(url){
  const id=++generation
  const port=globalThis.webkit.messageHandlers.rooms
  const post=(op,body)=>port.postMessage({op,generation:id,...body})
  const socket={
    readyState:0,bufferedAmount:0,
    send:text=>post('send',{text}),
    close:()=>{
      socket.readyState=3
      if(generation===id)delete globalThis.pelagicRoomEvent
      post('close',{})
    }
  }
  globalThis.pelagicRoomEvent=({generation:which,type,text})=>{
    if(which!==id||socket.readyState>=2)return
    if(type==='open'){socket.readyState=1;socket.onopen?.()}
    else if(type==='message')socket.onmessage?.({data:text})
    else socket.onerror?.()
  }
  post('open',{url})
  return socket
}

// The master window issues a local control grant. No PINs are included in the public map.
export function newControlPin(){const n=crypto.getRandomValues(new Uint32Array(1))[0];return String(100000+n%900000)}
export function makeControlRegistry(makeId=()=>crypto.randomUUID()){
 const grants=new Map();
 return {
  authorize(tokens,client,id,pin){const token=tokens.find(t=>t.id===id&&t.kind==='player');if(typeof client!=='string'||client.length>100||!token?.controlPin||token.controlPin!==pin)return null;const grant=makeId();grants.set(client,{id,grant,pin});return grant},
  permits(tokens,client,id,grant){const g=grants.get(client),t=tokens.find(t=>t.kind==='player'&&t.id===id);return !!(g&&t?.controlPin&&g.id===id&&g.grant===grant&&g.pin===t.controlPin)},
  release(client){grants.delete(client)}
 }
}

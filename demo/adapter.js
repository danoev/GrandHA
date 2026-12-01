/* Development adapter only. This file is never packaged with the integration. */
const panel = document.querySelector('grandha-panel');
const connection = new EventTarget();
connection.subscribeMessage = async (callback) => {
  const interval = setInterval(()=>callback({kind:'playback'}), 2000);
  return async ()=>clearInterval(interval);
};
panel.hass = {
  connection,
  async callWS(message) {
    const res = await fetch('/api', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(message)});
    const body = await res.json();
    if(!res.ok) throw Error(body.error || 'Demo API error');
    return body;
  }
};

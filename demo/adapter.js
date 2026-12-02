/* Development adapter only. This file is never packaged with the integration. */
const panel = document.querySelector('grandha-panel');
const query = new URLSearchParams(location.search);
if (query.get('workspace') === 'programmer') panel.view = 'Programmer';
let loadExample = panel.view === 'Programmer' && query.get('example') === 'alternating';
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
    if (loadExample && message.type === 'lighting_studio/bootstrap') {
      loadExample = false;
      const pendants = body.fixtures
        .filter((row) => /^light\.demo_pendant_0[1-6]$/.test(row.entity_id))
        .sort((a, b) => a.entity_id.localeCompare(b.entity_id))
        .map((row) => row.id);
      if (pendants.length === 6) {
        const group = body.groups.find((row) =>
          row.fixture_ids.length === pendants.length &&
          row.fixture_ids.every((id, index) => id === pendants[index]),
        );
        panel.desk.select(pendants, group?.id);
        panel.desk.apply({ rgb_color: [255, 0, 0], brightness_pct: 60 });
        panel.desk.subset('even');
        panel.desk.apply({ rgb_color: [0, 255, 0] });
        panel.desk.readSelection();
        panel.desk.motionScope = 'programmed';
        panel.desk.recordName = 'Christmas alternating look';
      }
    }
    return body;
  }
};

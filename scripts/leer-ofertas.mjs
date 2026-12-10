// Lee ofertas_publicas por tandas: Supabase corta cada respuesta (1.000 filas por defecto), asi que se pide hasta que no vengan mas.
export async function leerOfertas(url, anon, cols) {
  const todas = new Map(); // por id: si la tabla cambia entre tandas no se repiten
  for (let desde = 0; ; ) {
    const r = await fetch(`${url}/rest/v1/ofertas_publicas?select=${cols}&order=fecha_publicacion.desc.nullslast,created_at.desc,id.asc&limit=1000&offset=${desde}`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const tanda = await r.json();
    if (!tanda.length) return [...todas.values()];
    for (const o of tanda) todas.set(o.id, o);
    desde += tanda.length;
  }
}

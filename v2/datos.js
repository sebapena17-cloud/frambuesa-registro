// Mi Frambuesa v2 · datos.js
// De dónde salen los datos. Por ahora la v2 solo LEE el respaldo en internet (lo que sube tu app de siempre),
// así las dos apps nunca se pisan. Entrar: correo + código, una vez por teléfono.
'use strict';
const Datos = {
  sb: null, D: null, actualizado: null, email: null,
  esLocal: /^(localhost|127\.0\.0\.1)$/.test(location.hostname),

  async cliente() {
    if (this.sb) return this.sb;
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
    this.sb = createClient(CONFIG.url, CONFIG.anon, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fr2-auth' } });
    return this.sb;
  },
  // Devuelve 'listo', 'entrar' (falta el correo) o 'sin-acceso'
  async iniciar() {
    if (this.esLocal) {   // en el computador de pruebas: copia local de los datos
      const r = await fetch('../datos-reales/estado.json'); if (r.ok) { this.D = await r.json(); this.actualizado = new Date().toISOString(); return 'listo'; }
    }
    const sb = await this.cliente(), { data } = await sb.auth.getSession();
    if (!data.session) return 'entrar';
    this.email = data.session.user.email;
    const rol = (await sb.rpc('fr_rol')).data; if (!rol) return 'sin-acceso';
    await this.traer(); return 'listo';
  },
  async traer() {
    const { data, error } = await this.sb.from('frambuesa_estado').select('data,actualizado').eq('id', 'principal').single();
    if (error) throw error;
    this.D = data.data; this.actualizado = data.actualizado;
  },
  async mandarCodigo(email) { const sb = await this.cliente(); const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } }); if (error) throw error; this.email = email; },
  async verificar(codigo) { const { error } = await this.sb.auth.verifyOtp({ email: this.email, token: codigo, type: 'email' }); if (error) throw error; },
  // Foto: link firmado por 1 hora (la carpeta es privada)
  cache: {},
  async foto(id) {
    if (this.esLocal) return null;
    if (this.cache[id]) return this.cache[id];
    const { data } = await this.sb.storage.from(CONFIG.bucket).createSignedUrl(id + '.jpg', 3600);
    return (this.cache[id] = data && data.signedUrl);
  },
};

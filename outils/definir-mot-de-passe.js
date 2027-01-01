// Définit le mot de passe unique de KAELYX CAST STUDIO.
// Le mot de passe n'est jamais enregistré en clair : seule son empreinte (scrypt) va dans src/master-pass.json.
const crypto = require('crypto'), fs = require('fs'), path = require('path');
function ask(q) {
  return new Promise(res => {
    const out = process.stdout, inp = process.stdin; let s = '';
    out.write(q); inp.setRawMode(true); inp.resume(); inp.setEncoding('utf8');
    const on = c => {
      for (const ch of c) {
        if (ch === '\r' || ch === '\n') { inp.setRawMode(false); inp.pause(); inp.removeListener('data', on); out.write('\n'); return res(s); }
        if (ch === '\u0003') { out.write('\nAnnulé.\n'); process.exit(1); }
        if (ch === '\u0008' || ch === '\u007f') { if (s.length) { s = s.slice(0, -1); out.write('\b \b'); } continue; }
        if (ch >= ' ') { s += ch; out.write('*'); }
      }
    };
    inp.on('data', on);
  });
}
(async () => {
  console.log('\n  KAELYX CAST STUDIO - mot de passe de l\'application\n');
  console.log('  Ce mot de passe sera demandé sur TOUTES les installations.');
  console.log('  Choisis-en un long (12 caractères ou plus), que tu n\'utilises nulle part ailleurs.\n');
  const a = await ask('  Mot de passe : ');
  if (a.length < 8) { console.log('\n  Trop court : 8 caractères minimum (12 conseillés). Rien n\'a été changé.\n'); process.exit(1); }
  const b = await ask('  Confirme le mot de passe : ');
  if (a !== b) { console.log('\n  Les deux mots de passe ne sont pas identiques. Rien n\'a été changé.\n'); process.exit(1); }
  const salt = crypto.randomBytes(16), N = 32768, r = 8, p = 1;
  const hash = crypto.scryptSync(a, salt, 32, { N, r, p, maxmem: 128 * N * r * 2 });
  const f = path.join(__dirname, '..', 'src', 'master-pass.json');
  fs.writeFileSync(f, JSON.stringify({ v: 1, salt: salt.toString('base64'), hash: hash.toString('base64'), N, r, p }, null, 2));
  console.log('\n  OK : mot de passe enregistré (chiffré) dans src\\master-pass.json.');
  console.log('  Lance maintenant PUBLIER-MISE-A-JOUR.bat pour l\'envoyer à toutes les installations.\n');
})();

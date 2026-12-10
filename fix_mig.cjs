const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf-8');

code = code.replace(/return saved \? JSON\.parse\(saved\) : DEFAULT_FAVORITES;/, `if (saved) {
             const parsed = JSON.parse(saved);
             // Migrate legacy string favorites to object
             const migrated = parsed.map(t => {
                 if (typeof t === 'string') {
                     let s = t, p = '';
                     if (t.includes('_')) [s, p] = t.split('_');
                     else if (t.length === 6) { s = t.slice(0,3); p = t.slice(3); }
                     return { s, p, c: colors[Math.floor(Math.random() * colors.length)] };
                 }
                 return t;
             });
             return migrated;
          }
          return DEFAULT_FAVORITES;`);

fs.writeFileSync('App.tsx', code);

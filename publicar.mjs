import { execSync as x } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const url = x('git remote get-url origin').toString().trim(), g = c => x('git ' + c, { cwd: 'dist', stdio: 'inherit' });
const nome = x('git config user.name').toString().trim(), mail = x('git config user.email').toString().trim();
writeFileSync('dist/.nojekyll', '');
g('init -q -b gh-pages'); g('add -A'); g(`-c user.name="${nome}" -c user.email="${mail}" commit -q -m "Publica o Melan Games"`); g(`push -q -f ${url} gh-pages`);

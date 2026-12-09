'use strict';
// Only these exact new bytes are excluded from earlier reader preservation tests.
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const marker = '<!-- theology-contested-inheritance-assets -->';
function tag() {
  const version = crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'reader-links.js'))).digest('hex').slice(0,12);
  return marker + '<script defer src="./contested-inheritance/reader-links.js?v=' + version + '"></script>';
}
function stripIntegration(html) {
  return html.replace(/<!-- theology-contested-inheritance-assets --><script defer src="\.\/contested-inheritance\/reader-links\.js\?v=[0-9a-f]{12}"><\/script>/g,'');
}
function integrate(html) {
  const clean=stripIntegration(html);
  const anchor = '<!-- theology-purpose-assets -->';
  if (clean.split(anchor).length!==2 || clean.includes(marker)) throw new Error('Reader placement drift');
  return clean.replace(anchor,tag()+anchor);
}
if(require.main===module) for (const f of ['index.html','san-reader.html']) {
  const url=path.join(__dirname,'..',f);
  fs.writeFileSync(url,integrate(fs.readFileSync(url,'utf8')));
}
module.exports={integrate,stripIntegration};

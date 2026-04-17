const { execSync } = require('child_process');
const fs = require('fs');

// Find item number by username attribute
function findItem(username) {
  for (let i = 1; i <= 50; i++) {
    try {
      const attrs = execSync(
        `dbus-send --session --print-reply --dest=org.freedesktop.secrets ` +
        `/org/freedesktop/secrets/collection/login/${i} ` +
        `org.freedesktop.DBus.Properties.Get string:org.freedesktop.Secret.Item string:Attributes 2>/dev/null`
      ).toString();
      if (attrs.includes(`"${username}"`)) return i;
    } catch (_) {}
  }
  return null;
}

// Read secret via dbus-next (single persistent connection) by item path
async function readByItem(itemNum) {
  const dbus = require('/home/d/Workspace/tinder_roast_chicken_game/backend/node_modules/dbus-next');
  const bus = dbus.sessionBus();
  try {
    const svcObj = await bus.getProxyObject('org.freedesktop.secrets', '/org/freedesktop/secrets');
    const svc = svcObj.getInterface('org.freedesktop.Secret.Service');
    const [, session] = await svc.OpenSession('plain', new dbus.Variant('s', ''));
    const itemObj = await bus.getProxyObject('org.freedesktop.secrets', `/org/freedesktop/secrets/collection/login/${itemNum}`);
    const item = itemObj.getInterface('org.freedesktop.Secret.Item');
    const secret = await item.GetSecret(session);
    return Buffer.from(secret[2]).toString('utf8');
  } finally {
    bus.disconnect();
  }
}

async function main() {
  // Check if dbus-next is in backend
  try { require('/home/d/Workspace/tinder_roast_chicken_game/backend/node_modules/dbus-next'); }
  catch(e) { console.error('dbus-next not in backend/node_modules'); process.exit(1); }

  const ghItem = findItem('GITHUB_TOKEN');
  const rlItem = findItem('RAILWAY_TOKEN');

  console.log('GITHUB_TOKEN item:', ghItem);
  console.log('RAILWAY_TOKEN item:', rlItem);

  if (!ghItem || !rlItem) {
    console.error('One or both tokens not found in keyring. Please add them via Workshop secrets.');
    process.exit(1);
  }

  const ghToken = await readByItem(ghItem);
  const rlToken = await readByItem(rlItem);

  fs.writeFileSync('/tmp/_gh_token', ghToken);
  fs.writeFileSync('/tmp/_railway_token', rlToken);

  // Get GitHub username
  const userJson = execSync(`curl -sf -H "Authorization: token ${ghToken}" https://api.github.com/user`).toString();
  const user = JSON.parse(userJson);
  fs.writeFileSync('/tmp/_gh_user', user.login);
  console.log('GitHub user:', user.login);
  console.log('Tokens written to /tmp/_gh_token and /tmp/_railway_token');
}

main().catch(e => { console.error(e.message); process.exit(1); });

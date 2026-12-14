const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, 'data', 'store.json');

function readStore() {
  try {
    return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const initial = { campaigns: [], transactions: [] };
    writeStore(initial);
    return initial;
  }
}

function writeStore(data) {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  const tempPath = `${dataPath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2));
  fs.renameSync(tempPath, dataPath);
}

module.exports = { readStore, writeStore };

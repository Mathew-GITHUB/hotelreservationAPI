const fs = require('fs/promises');
const path = require('path');

function filePath(name) {
  return path.join(__dirname, '..', 'data', `${name}.json`);
}

async function readData(name) {
  const text = await fs.readFile(filePath(name), 'utf8');
  return JSON.parse(text);
}

async function writeData(name, data) {
  await fs.writeFile(filePath(name), JSON.stringify(data, null, 2));
}

// IDs are 1, 2, 3 ...
function nextId(list, key) {
  return list.length === 0 ? 1 : Math.max(...list.map((item) => item[key])) + 1;
}

module.exports = { readData, writeData, nextId };

const fs = require('fs/promises');
const path = require('path');

const { ensureDir } = require('./file-utils');

function createLogger(logDir) {
  return {
    async info(message, meta = {}) {
      await writeLog(logDir, 'info', message, meta);
    },
    async warn(message, meta = {}) {
      await writeLog(logDir, 'warn', message, meta);
    },
    async error(message, meta = {}) {
      await writeLog(logDir, 'error', message, meta);
    },
  };
}

async function writeLog(logDir, level, message, meta) {
  const line = JSON.stringify({
    level,
    message,
    meta,
    at: new Date().toISOString(),
  });

  console.log(line);

  const filePath = path.join(logDir, `${new Date().toISOString().slice(0, 10)}.log`);
  await ensureDir(logDir);
  await fs.appendFile(filePath, `${line}\n`, 'utf8');
}

module.exports = { createLogger };

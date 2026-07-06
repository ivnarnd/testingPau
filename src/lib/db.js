import fs from 'fs/promises';
import path from 'path';

const localDbPath = path.join(process.cwd(), 'src/data/db.json');
const tmpDbPath = '/tmp/db.json';

// Determine if we are in serverless deployment
const isServerless = process.env.VERCEL || process.env.NOW_BUILD || process.env.NODE_ENV === 'production';

async function getDbPath() {
  if (isServerless) {
    try {
      // Check if file already exists in /tmp
      await fs.access(tmpDbPath);
      return tmpDbPath;
    } catch {
      // Copy initial db.json file to /tmp/db.json if it doesn't exist
      try {
        const initialData = await fs.readFile(localDbPath, 'utf-8');
        await fs.writeFile(tmpDbPath, initialData, 'utf-8');
        return tmpDbPath;
      } catch (err) {
        console.error('Error copying database to /tmp:', err);
        return localDbPath;
      }
    }
  }
  return localDbPath;
}

export async function readDB() {
  try {
    const dbPath = await getDbPath();
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file:', error);
    return { patients: [], appointments: [] };
  }
}

export async function writeDB(data) {
  try {
    const dbPath = await getDbPath();
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing to database file:', error);
    
    // If it fails due to Read-Only file system, force a write to /tmp
    if (error.code === 'EROFS') {
      try {
        await fs.writeFile(tmpDbPath, JSON.stringify(data, null, 2), 'utf-8');
        return;
      } catch (innerError) {
        console.error('Critical: Failed to write to /tmp as well:', innerError);
      }
    }
    
    throw new Error('Error guardando los datos.');
  }
}

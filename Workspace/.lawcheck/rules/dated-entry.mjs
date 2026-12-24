// An entry of Sources, Generated or Topics is a folder named "yyyy.mm.dd - Name", so the folders sort by time and still
// read like titles. One exception: a topic that never ends is named by its name alone, such as "Topics/Visitors' page".
const PLACES = ['Sources', 'Generated', 'Topics'];
const DATED = /^(\d{4})\.(\d{2})\.(\d{2}) - \S/;

function isRealDay(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function mistake(path) {
  const [place, entry, ...inside] = path.split('/');
  if (!PLACES.includes(place)) return undefined;
  if (!inside.length) return `"${entry}" lies straight in ${place}; put it into a folder named "yyyy.mm.dd - Name"`;
  if (place === 'Topics' && !/^\d/.test(entry)) return undefined;
  const day = DATED.exec(entry)?.slice(1).map(Number);
  if (!day) return `"${entry}" in ${place} is not named "yyyy.mm.dd - Name", for example "2027.03.02 - Paper maps"`;
  if (!isRealDay(...day)) return `"${entry}" in ${place} names a day that does not exist`;
  return undefined;
}

export function check({ files: [file] }) {
  const message = mistake(file.path);
  return message ? [{ message }] : [];
}

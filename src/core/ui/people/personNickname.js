const surnameParticles = new Set(['DE', 'DEL', 'LA', 'LAS', 'LOS', 'Y']);

export function suggestedNickname(name) {
  const words = String(name ?? '').trim().toLocaleUpperCase('es-PE').split(/\s+/).filter(Boolean);
  const groups = [];
  for (let index = 0; index < words.length; index++) {
    const group = [words[index]];
    while (surnameParticles.has(words[index]) && index + 1 < words.length) group.push(words[++index]);
    groups.push(group.join(' '));
  }
  return groups.length < 2 ? (groups[0] ?? '') : groups[0] + ' ' + groups[Math.max(1, groups.length - 2)];
}

export function personNickname(name, nickname) {
  const saved = String(nickname ?? '').trim();
  if (saved) return saved.toLocaleUpperCase('es-PE');
  const fullName = String(name ?? '').trim();
  return suggestedNickname(fullName.split('@')[0]);
}

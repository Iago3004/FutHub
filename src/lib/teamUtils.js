export const POSITIONS = [
  { value: "goleiro", label: "Goleiro" },
  { value: "zagueiro", label: "Zagueiro" },
  { value: "lateral", label: "Lateral" },
  { value: "volante", label: "Volante" },
  { value: "meio-campo", label: "Meio-Campo" },
  { value: "atacante", label: "Atacante" },
];

export const ATTRIBUTES = [
  { key: "velocidade", label: "Velocidade" },
  { key: "forca", label: "Força" },
  { key: "drible", label: "Drible" },
  { key: "chute", label: "Chute" },
  { key: "defesa", label: "Defesa" },
  { key: "passe", label: "Passe" },
  { key: "fisico", label: "Físico" },
];

export function getPositionLabel(value) {
  return POSITIONS.find((p) => p.value === value)?.label || value;
}

export function getMemberAverageScore(userId, ratings) {
  const memberRatings = ratings.filter((r) => r.rated_user_id === userId);
  if (memberRatings.length === 0) return null;

  const attrAverages = ATTRIBUTES.map((attr) => {
    const values = memberRatings.map((r) => r[attr.key]).filter((v) => v != null && v > 0);
    if (values.length === 0) return null;
    return values.reduce((a, b) => a + b, 0) / values.length;
  }).filter((v) => v != null);

  if (attrAverages.length === 0) return null;
  return attrAverages.reduce((a, b) => a + b, 0) / attrAverages.length;
}

export function getMemberAttrAverages(userId, ratings) {
  const memberRatings = ratings.filter((r) => r.rated_user_id === userId);
  return ATTRIBUTES.map((attr) => {
    const values = memberRatings.map((r) => r[attr.key]).filter((v) => v != null && v > 0);
    if (values.length === 0) return { ...attr, avg: null };
    return { ...attr, avg: values.reduce((a, b) => a + b, 0) / values.length };
  });
}

export function drawBalancedTeams(members, ratings, numTeams) {
  const scored = members.map((member) => ({
    member,
    score: getMemberAverageScore(member.user_id, ratings) ?? 5,
  }));

  scored.sort((a, b) => b.score - a.score);

  const teams = Array.from({ length: numTeams }, () => []);
  scored.forEach((item, index) => {
    const round = Math.floor(index / numTeams);
    const posInRound = index % numTeams;
    const teamIdx = round % 2 === 0 ? posInRound : numTeams - 1 - posInRound;
    teams[teamIdx].push(item);
  });

  return teams.map((players, i) => ({
    name: `Time ${String.fromCharCode(65 + i)}`,
    players,
    totalScore: players.reduce((sum, p) => sum + p.score, 0),
    avgScore: players.length > 0 ? players.reduce((sum, p) => sum + p.score, 0) / players.length : 0,
  }));
}
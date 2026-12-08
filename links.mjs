const items = {
  carrot: ['🥕', 'Морковь'], honey: ['🍯', 'Мёд'], nut: ['🌰', 'Орех'], bone: ['🦴', 'Косточка'],
  web: ['🕸️', 'Паутина'], wool: ['🧶', 'Клубок шерсти'], egg: ['🥚', 'Яйцо'], flower: ['🌼', 'Цветок'],
  milk: ['🥛', 'Молоко'], log: ['🪵', 'Бревно'],
};
const encounters = [
  ['🐇', 'Кролик', 'carrot', 'bone log web'],
  ['🐝', 'Пчела', 'honey', 'wool nut bone'],
  ['🐿️', 'Белка', 'nut', 'wool milk web'],
  ['🐕', 'Собака', 'bone', 'web wool flower'],
  ['🕷️', 'Паук', 'web', 'milk wool bone'],
  ['🐑', 'Овца', 'wool', 'honey egg web'],
  ['🐔', 'Курица', 'egg', 'log wool bone'],
  ['🦋', 'Бабочка', 'flower', 'bone milk log'],
  ['🐄', 'Корова', 'milk', 'web nut wool'],
  ['🦫', 'Бобр', 'log', 'egg honey web'],
];

export function linkRounds(shuffle) {
  return shuffle(encounters).map(([picture, name, answer, alternatives], index) => {
    const ids = [answer, ...shuffle(alternatives.split(' ')).slice(0, index < 3 ? 1 : index < 7 ? 2 : 3)];
    const choices = shuffle(ids).map(id => ({ id, picture: items[id][0], name: items[id][1] }));
    return { friend: { picture, name }, target: choices.find(item => item.id === answer), choices, prompt: 'Что подходит этому животному?' };
  });
}

export function showFriend(host, friend) {
  const scene = document.createElement('div');
  scene.className = 'friend-scene';
  const animal = document.createElement('span');
  animal.className = 'friend-animal';
  animal.role = 'img';
  animal.setAttribute('aria-label', friend.name);
  animal.textContent = friend.picture;
  const thought = document.createElement('span');
  thought.className = 'friend-thought';
  thought.textContent = '?';
  thought.setAttribute('aria-hidden', 'true');
  scene.append(animal, thought);
  host.append(scene);
}

// All models share a 120 × 80 drawing surface. Coordinates describe the block itself.
function block(name, kind, color, x, y, width, height) {
  return { name, kind, color, x, y, width, height };
}

const wheel = (x, y, size) => block('Колесо', 'wheel', 'slate', x, y, size, size);

export const models = [
  { id: 'boat', name: 'Парусник', parts: [
    block('Большой парус', 'sail', 'coral', 24, 6, 34, 43),
    block('Маленький парус', 'fin', 'gold', 61, 17, 26, 32),
    block('Корпус лодки', 'hull', 'blue', 12, 51, 96, 20),
  ] },
  { id: 'car', name: 'Машинка', parts: [
    block('Кабина', 'cabin', 'mint', 32, 13, 48, 23),
    block('Кузов', 'body', 'coral', 12, 36, 96, 20),
    wheel(23, 55, 20), wheel(77, 55, 20),
  ] },
  { id: 'rocket', name: 'Ракета', parts: [
    block('Нос ракеты', 'peak', 'coral', 45, 2, 30, 20),
    block('Корпус с окошком', 'port', 'blue', 45, 22, 30, 36),
    block('Левое крыло', 'sail', 'mint', 26, 38, 18, 24),
    block('Правое крыло', 'fin', 'mint', 76, 38, 18, 24),
    block('Огонь', 'flame', 'gold', 48, 58, 24, 20),
  ] },
  { id: 'balloon', name: 'Воздушный шар', parts: [
    block('Купол', 'canopy', 'coral', 28, 2, 64, 46),
    block('Стропы', 'ropes', 'slate', 44, 48, 32, 13),
    block('Корзинка', 'basket', 'gold', 46, 61, 28, 15),
  ] },
  { id: 'train', name: 'Паровоз', parts: [
    block('Труба', 'chimney', 'coral', 24, 16, 18, 20),
    block('Котёл', 'body', 'mint', 15, 36, 54, 19),
    block('Кабина', 'cabin', 'blue', 69, 17, 33, 38),
    wheel(19, 55, 18), wheel(45, 55, 18), wheel(73, 55, 18),
  ] },
  { id: 'tractor', name: 'Трактор', parts: [
    block('Кабина', 'cabin', 'mint', 25, 9, 36, 28),
    block('Капот', 'body', 'gold', 18, 37, 85, 15),
    wheel(21, 48, 28), wheel(79, 52, 18),
  ] },
  { id: 'plane', name: 'Самолёт', parts: [
    block('Хвост', 'fin', 'coral', 14, 15, 20, 19),
    block('Дальнее крыло', 'sail', 'blue', 44, 8, 24, 26),
    block('Корпус', 'nose', 'gold', 10, 34, 99, 18),
    block('Ближнее крыло', 'lower-wing', 'mint', 38, 52, 31, 24),
  ] },
  { id: 'truck', name: 'Самосвал', parts: [
    block('Кузов', 'hopper', 'gold', 10, 17, 60, 28),
    block('Кабина', 'cabin', 'coral', 73, 20, 31, 25),
    block('Основание', 'body', 'blue', 15, 45, 90, 12),
    wheel(24, 56, 20), wheel(76, 56, 20),
  ] },
  { id: 'cutter', name: 'Катер', parts: [
    block('Флажок', 'flag', 'coral', 53, 5, 23, 20),
    block('Рубка', 'cabin', 'gold', 37, 26, 43, 21),
    block('Нижняя палуба', 'body', 'mint', 22, 47, 76, 9),
    block('Корпус катера', 'hull', 'blue', 10, 56, 101, 16),
  ] },
  { id: 'helicopter', name: 'Вертолёт', parts: [
    block('Винт', 'rotor', 'slate', 35, 10, 64, 15),
    block('Хвост', 'tail', 'gold', 9, 28, 35, 19),
    block('Кабина', 'cabin', 'mint', 44, 26, 56, 32),
    block('Шасси', 'skid', 'coral', 41, 58, 60, 14),
  ] },
];

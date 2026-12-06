const towns = [
  ['mogadishu', 'Muqdisho', 'Mogadishu', 2.03711, 45.34375],
  ['baidoa', 'Baydhabo', 'Baidoa', 3.11383, 43.64980],
  ['bosaso', 'Boosaaso', 'Bosaso', 11.28421, 49.18158],
  ['marko', 'Marka', 'Marko', 1.71594, 44.77166],
  ['barawe', 'Baraawe', 'Barawe', 1.11320, 44.02970],
  ['bardhere', 'Baardheere', 'Bardhere', 2.34464, 42.27644, 'gedo'],
  ['hargeisa', 'Hargeysa', 'Hargeisa', 9.56000, 44.06500],
  ['berbera', 'Berbera', 'Berbera', 10.43959, 45.01432],
  ['burco', 'Burco', 'Burco', 9.52213, 45.53363],
  ['borama', 'Boorama', 'Borama', 9.93611, 43.18278],
  ['jigjiga', 'Jigjiga', 'Jigjiga', 9.35000, 42.80000, 'ethiopia'],
  ['garbaharey', 'Garbahaarey', 'Garbaharey', 3.32892, 42.22091, 'gedo'],
  ['ceelwaaq', 'Ceelwaaq', 'Ceelwaaq', 2.79167, 41.01583, 'gedo'],
  ['cabudwaaq', 'Cabudwaaq', 'Cabudwaaq', 6.24585, 46.22470],
  ['dhuuso-mareeb', 'Dhuusamareeb', 'Dhuuso Mareeb', 5.53597, 46.38666],
  ['luuq', 'Luuq', 'Luuq', 3.80315, 42.54417, 'gedo'],
  ['doolow', 'Doolow', 'Doolow', 4.16639, 42.07861, 'gedo'],
  ['beled-xaawo', 'Beled Xaawo', 'Beled Xaawo', 3.92840, 41.87997, 'gedo'],
  ['buurdhuubo', 'Buurdhuubo', 'Buurdhuubo', 3.16853, 42.49469, 'gedo'],
  ['balanbale', 'Balanbale', 'Balanbale', 5.76897, 45.76297],
  ['lascanod', 'Laascaanood', 'Lascanod', 8.47738, 47.35971],
];

export const gedo = {id: 'gedo', so: 'Gobolka Gedo', en: 'Gedo region', group: 'gedo'};
export const serviceTowns = towns.map(([id, so, en, latitude, longitude, group = 'somalia']) => ({
  id, so, en, latitude, longitude, group,
}));

export function mapPoint(latitude, longitude) {
  return [(longitude - 38.3) * 41, (12.6 - latitude) * 41];
}

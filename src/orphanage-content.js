export const orphanageName = 'Xarunta Daryeelka iyo Waxbarashada Agoonta';

export const orphanageSlides = [
  {
    id: 'orphanage-exterior',
    image: '/slides/orphanage/exterior.jpg',
    title: 'Xarunta daryeelka agoonta',
    description: 'Xarunta SCO waxay isku keentaa hoy, daryeel iyo waxbarasho, oo ay ku jirto barashada Qur’aanka.',
    detail: 'Hoy iyo waxbarasho',
    alt: 'Dhismaha xarunta oo dabaqyo leh, saqafkiisuna cas yahay.',
  },
  {
    id: 'orphanage-housing-corridor',
    image: '/slides/orphanage/housing-corridor.jpg',
    title: 'Qaybta hoyga carruurta',
    description: 'Muuqaal gudaha ah oo muujinaya marinka u dhexeeya qolalka xarunta.',
    detail: 'Hoyga carruurta',
    alt: 'Marin iftiin leh oo albaabbo qolal ah ay labada dhinac kaga yaallaan.',
  },
  {
    id: 'orphanage-interior-room',
    image: '/slides/orphanage/interior-room.jpg',
    title: 'Waxbarasho iyo barashada Qur’aanka',
    description: 'Waxbarashada iyo barashada Qur’aanku waxay ka mid yihiin adeegyada xarunta. Sawirkani wuxuu muujinayaa qol ku yaal gudaha dhismaha.',
    detail: 'Dugsiga iyo Qur’aanka',
    alt: 'Qol bannaan oo gudaha xarunta ku yaal, leh daaqado iyo sagxad dhalaalaysa.',
  },
  {
    id: 'orphanage-main-hall',
    image: '/slides/orphanage/main-hall.jpg',
    title: 'Hoolka weyn ee xarunta',
    description: 'Sawir ballaadhan oo muujinaya gudaha hoolka, tiirarka iyo daaqadaha.',
    detail: 'Gudaha xarunta',
    alt: 'Hool bannaan oo waasac ah, leh tiirar iyo daaqado.',
  },
  {
    id: 'orphanage-stair-landing',
    image: '/slides/orphanage/stair-landing.jpg',
    title: 'Jaranjarada iyo marinka',
    description: 'Muuqaalka jaranjarada iyo meel bannaan oo ku xigta hoolka.',
    detail: 'Gudaha xarunta',
    alt: 'Jaranjaro bir madow ku wareegsan tahay oo ku dhow hool bannaan.',
  },
  {
    id: 'orphanage-counter-and-shelves',
    image: '/slides/orphanage/counter-and-shelves.jpg',
    title: 'Qol leh miis iyo armaajooyin',
    description: 'Muuqaal kale oo ka mid ah qolalka gudaha xarunta.',
    detail: 'Gudaha xarunta',
    alt: 'Qol leh miis dheer iyo armaajooyin furan.',
  },
  {
    id: 'orphanage-doorway-corridor',
    image: '/slides/orphanage/doorway-corridor.jpg',
    title: 'Marinka qolalka',
    description: 'Marin gudaha ah oo leh albaabbo ku kala yaal labada dhinac.',
    detail: 'Gudaha xarunta',
    alt: 'Marin derbiyadiisu huruud yihiin oo leh albaabbo bir ah.',
  },
  {
    id: 'orphanage-tiled-room',
    image: '/slides/orphanage/tiled-room.jpg',
    title: 'Qol leh sagxad iyo derbiyo la dahaadhay',
    description: 'Sawir dhow oo muujinaya sagxadda iyo derbiyada la dahaadhay.',
    detail: 'Gudaha xarunta',
    alt: 'Gudaha qol ay sagxadda iyo qayb ka mid ah derbiyada ka muuqdaan.'
  },
].map(slide => ({...slide, label: orphanageName, scope: 'Somali Charity Organization'}));

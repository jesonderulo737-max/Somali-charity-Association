export const orphanageName = 'Xarunta Daryeelka iyo Waxbarashada Agoonta';

export const orphanageSlides = [
  {
    id: 'orphanage-exterior',
    image: '/slides/orphanage/exterior.jpg',
    title: 'Xarunta daryeelka agoonta',
    description: "Xarunta SCO waxay carruurta siisaa hoy iyo daryeel. Waxay halkaas ku helaan waxbarasho iyo barashada Qur’aanka.",
    detail: 'Hoy iyo waxbarasho',
    alt: 'Dhismaha xarunta oo dabaqyo leh, saqafkiisuna cas yahay.',
  },
  {
    id: 'orphanage-housing-corridor',
    image: '/slides/orphanage/housing-corridor.jpg',
    title: 'Qaybta hoyga carruurta',
    description: "Marinkan ayaa isku xira qolalka hoyga.",
    detail: 'Hoyga carruurta',
    alt: "Marin iftiin leh oo ay labada dhinac kaga yaallaan albaabbada qolalka.",
  },
  {
    id: 'orphanage-interior-room',
    image: '/slides/orphanage/interior-room.jpg',
    title: "Waxbarashada dugsiga iyo Qur’aanka",
    description: "Xarunta waxaan ku bixinnaa waxbarashada dugsiga iyo barashada Qur’aanka. Sawirku wuxuu muujinayaa qol xarunta ka mid ah.",
    detail: 'Dugsiga iyo Qur’aanka',
    alt: "Qol bannaan oo leh daaqado iyo sagxad dhalaalaysa.",
  },
  {
    id: 'orphanage-main-hall',
    image: '/slides/orphanage/main-hall.jpg',
    title: 'Hoolka weyn ee xarunta',
    description: "Halkan waxaa ka muuqda hoolka weyn, tiirarkiisa iyo daaqadihiisa.",
    detail: 'Gudaha xarunta',
    alt: "Hool bannaan oo weyn, leh tiirar iyo daaqado.",
  },
  {
    id: 'orphanage-stair-landing',
    image: '/slides/orphanage/stair-landing.jpg',
    title: 'Jaranjarada iyo marinka',
    description: "Jaranjarada ayaa hoolka agtiisa ku taalla.",
    detail: 'Gudaha xarunta',
    alt: "Jaranjaro xayndaab bir madow leh oo ku taalla hoolka agtiisa.",
  },
  {
    id: 'orphanage-counter-and-shelves',
    image: '/slides/orphanage/counter-and-shelves.jpg',
    title: "Qolka miiska iyo khaanadaha leh",
    description: "Kani waa qol kale oo ku yaal gudaha xarunta.",
    detail: 'Gudaha xarunta',
    alt: "Miis dheer iyo khaanado furan oo ku yaal qol xarunta ka mid ah.",
  },
  {
    id: 'orphanage-doorway-corridor',
    image: '/slides/orphanage/doorway-corridor.jpg',
    title: 'Marinka qolalka',
    description: "Albaabbada qolalku waxay ku yaallaan labada dhinac ee marinka.",
    detail: 'Gudaha xarunta',
    alt: "Marin leh derbiyo huruud ah iyo albaabbo bir ah.",
  },
  {
    id: 'orphanage-tiled-room',
    image: '/slides/orphanage/tiled-room.jpg',
    title: "Qol leh sagxad iyo derbiyo la dahaadhay",
    description: "Sawir dhow oo laga qaaday sagxadda iyo derbiyada la dahaadhay.",
    detail: 'Gudaha xarunta',
    alt: "Sagxadda iyo qaybta hoose ee derbiyada qol la dahaadhay."
  },
].map(slide => ({...slide, label: orphanageName, scope: 'Somali Charity Organization'}));

import { HISTORY_QUESTIONS } from './quizGameData.js';

const STORAGE_PREFIX = 'ninhgiang-cat-game-v2:';
const LEGACY_STORAGE_KEY = 'ninhgiang-cat-game-v1';

const COATS = [
  { id: 'silver', fur: '#aeb8c7', shadow: '#788497', cream: '#f5f0e8', ear: '#e9a6a4', eyes: '#66847a', stripe: '#7d8798' },
  { id: 'blue', fur: '#7e91a8', shadow: '#53667f', cream: '#f1eee9', ear: '#d99498', eyes: '#8b9b70', stripe: '#53677f' },
  { id: 'cream', fur: '#e9c99d', shadow: '#c39264', cream: '#fff5df', ear: '#e6a19a', eyes: '#728d73', stripe: '#ca9568' },
  { id: 'ginger', fur: '#e69358', shadow: '#b8653f', cream: '#fff0d9', ear: '#eea19a', eyes: '#75916b', stripe: '#b9633d' },
  { id: 'tuxedo', fur: '#55515c', shadow: '#393741', cream: '#fffaf1', ear: '#d9979a', eyes: '#8caa7a', stripe: '#393741' },
  { id: 'calico', fur: '#e7d2b7', shadow: '#9b827a', cream: '#fff7e9', ear: '#e69c96', eyes: '#81946e', stripe: '#715b57' },
];

function catArtwork(coatId, className, faceOnly = false, equipped = []) {
  const coat = COATS.find(item => item.id === coatId) || COATS[0];
  const markings = coat.id === 'calico'
    ? '<path d="M78 64 Q97 43 118 63 L107 91 Q88 98 72 83Z" fill="#715b57"/><path d="M171 120 Q201 101 224 123 Q215 147 187 150Z" fill="#e69358"/><path d="M73 184 Q91 167 110 185 L96 215 Q74 210 66 199Z" fill="#e69358"/>'
    : coat.id === 'tuxedo'
      ? '<path d="M112 139 Q140 128 168 139 L184 202 Q161 220 140 218 Q117 218 97 202Z" fill="#fffaf1"/><path d="M105 55 Q121 45 132 55 L123 87Z M148 54 Q162 45 175 55 L158 88Z" fill="#393741"/>'
      : '<path d="M126 45 Q139 58 134 77 M145 42 Q157 57 151 73 M163 47 Q173 58 168 69" fill="none" stroke="var(--cat-stripe)" stroke-width="7" stroke-linecap="round"/><path d="M86 78 Q98 73 107 80 M173 80 Q184 73 195 78" fill="none" stroke="var(--cat-stripe)" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
  const wearables = equipped.map(id => CATALOG.find(item => item.id === id)).filter(item => item?.type === 'wear');
  const outfit = wearables.find(item => item.slot === 'outfit');
  const accessories = wearables.filter(item => item.slot !== 'outfit').map(wearableArtwork).join('');
  const viewBox = faceOnly ? '22 18 236 180' : '0 0 280 300';
  return `<svg class="${className}" viewBox="${viewBox}" aria-hidden="true" style="--cat-fur:${coat.fur};--cat-shadow:${coat.shadow};--cat-cream:${coat.cream};--cat-ear:${coat.ear};--cat-eye:${coat.eyes};--cat-stripe:${coat.stripe}" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="142" cy="275" rx="91" ry="13" fill="#604977" opacity=".12"/>
    <path d="M75 224 C43 239 22 219 30 193 C35 174 51 171 64 182" fill="none" stroke="var(--cat-shadow)" stroke-width="25" stroke-linecap="round"/>
    <path d="M34 195 Q39 178 56 181" fill="none" stroke="var(--cat-cream)" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="143" cy="224" rx="78" ry="63" fill="var(--cat-fur)"/>
    <path d="M112 184 Q143 169 174 184 L188 255 Q169 270 143 270 Q117 270 98 254Z" fill="var(--cat-cream)"/>
    ${outfit ? wearableArtwork(outfit) : ''}
    <ellipse cx="91" cy="264" rx="31" ry="18" fill="var(--cat-cream)"/>
    <ellipse cx="140" cy="268" rx="31" ry="18" fill="var(--cat-cream)"/>
    <ellipse cx="188" cy="264" rx="31" ry="18" fill="var(--cat-cream)"/>
    <path d="M65 112 Q45 77 51 35 Q55 13 74 28 L111 61 Q140 49 169 61 L207 28 Q226 13 230 36 Q235 76 215 113Z" fill="var(--cat-shadow)"/>
    <path d="M64 73 Q59 48 67 34 Q72 32 93 68Z M189 68 Q210 32 216 34 Q224 49 217 74Z" fill="var(--cat-ear)"/>
    <path d="M52 112 Q54 55 102 55 Q142 36 181 55 Q228 52 230 112 Q230 164 197 184 Q170 202 141 199 Q108 199 81 182 Q51 163 52 112Z" fill="var(--cat-fur)"/>
    ${markings}
    <path d="M73 142 Q92 133 111 146 Q122 158 111 171 Q90 181 70 164Z M170 146 Q188 133 208 142 L211 164 Q190 181 169 171 Q158 158 170 146Z" fill="var(--cat-cream)"/>
    <ellipse cx="101" cy="124" rx="19" ry="24" fill="#fffaf5"/>
    <ellipse cx="181" cy="124" rx="19" ry="24" fill="#fffaf5"/>
    <ellipse cx="103" cy="127" rx="10" ry="15" fill="var(--cat-eye)"/>
    <ellipse cx="179" cy="127" rx="10" ry="15" fill="var(--cat-eye)"/>
    <circle cx="107" cy="120" r="5" fill="#fff"/>
    <circle cx="183" cy="120" r="5" fill="#fff"/>
    <ellipse cx="72" cy="157" rx="15" ry="7" fill="#ef9a9d" opacity=".4"/>
    <ellipse cx="210" cy="157" rx="15" ry="7" fill="#ef9a9d" opacity=".4"/>
    <path d="M135 148 Q142 142 149 148 Q147 157 142 158 Q136 156 135 148Z" fill="#d97878"/>
    <path d="M142 158 Q139 167 130 167 M142 158 Q145 167 154 167" fill="none" stroke="#51434a" stroke-width="3" stroke-linecap="round"/>
    <path d="M85 157 L46 151 M85 165 L48 171 M199 157 L238 151 M199 165 L236 171" fill="none" stroke="#6e6264" stroke-width="2" stroke-linecap="round" opacity=".75"/>
    ${accessories}
  </svg>`;
}

const EXTRA_FOODS = [
  ['salmon', 'Cá hồi tươi', '🍣', 85, 50], ['chicken', 'Ức gà', '🍗', 65, 40],
  ['shrimp', 'Tôm hấp', '🦐', 75, 35], ['beef', 'Thịt bò mềm', '🥩', 90, 45],
  ['tunaPate', 'Pate cá ngừ', '🥫', 70, 38], ['chickenPate', 'Pate gà', '🍲', 68, 36],
  ['fishSoup', 'Súp cá', '🍜', 55, 32], ['chickenSoup', 'Súp gà', '🥣', 55, 32],
  ['mackerel', 'Cá thu', '🐠', 72, 42], ['sardine', 'Cá mòi', '🐟', 48, 30],
  ['duck', 'Thịt vịt', '🦆', 78, 40], ['catCheese', 'Phô mai cho mèo', '🧀', 45, 20],
  ['catMilk', 'Sữa mèo', '🥛', 40, 22], ['fishCake', 'Bánh cá', '🍥', 50, 20],
  ['driedFish', 'Cá khô', '🐡', 42, 25], ['salmonSnack', 'Snack cá hồi', '🦴', 52, 18],
  ['chickenSnack', 'Snack gà', '🍖', 50, 18], ['premiumKibble', 'Hạt dinh dưỡng', '🫘', 88, 48],
  ['seaweedKibble', 'Hạt vị rong biển', '🌿', 62, 34], ['catnipTreat', 'Bánh cỏ bạc hà', '🍀', 58, 15],
].map(([id, name, emoji, price, fullness]) => ({ id, name, emoji, type: 'food', price, fullness }));

const EXTRA_WEAR = [
  ['beret', 'Mũ nồi', '🎨', 'hat', 75, '#b84b72', '#f3c9d5', 'beret', '★'],
  ['bucketHat', 'Mũ bucket', '👒', 'hat', 85, '#e1a94b', '#fff0bd', 'bucket', '✿'],
  ['flowerHat', 'Mũ hoa', '🌼', 'hat', 95, '#f2b94b', '#fff3a7', 'flower', '✿'],
  ['bunnyHood', 'Mũ tai thỏ', '🐰', 'hat', 115, '#f2d5dd', '#fff4f5', 'animal', ''],
  ['frogHood', 'Mũ ếch xanh', '🐸', 'hat', 115, '#76bd78', '#d8f3c4', 'animal', '●'],
  ['wizardHat', 'Mũ phù thủy', '🧙', 'hat', 125, '#7255aa', '#f4d45c', 'wizard', '★'],
  ['crown', 'Vương miện', '👑', 'hat', 160, '#f0bd45', '#fff0a5', 'crown', '◆'],
  ['strawberryHat', 'Mũ dâu tây', '🍓', 'hat', 105, '#e86d73', '#f9d56d', 'strawberry', '●'],
  ['sharkHood', 'Mũ cá mập', '🦈', 'hat', 120, '#6c9ebd', '#d5edf1', 'animal', ''],
  ['cowHood', 'Mũ bò sữa', '🐮', 'hat', 120, '#e8e4df', '#5b5360', 'animal', '●'],
  ['beanie', 'Mũ len', '🧶', 'hat', 78, '#d47768', '#f3c1a6', 'beanie', ''],
  ['chefHat', 'Mũ đầu bếp', '👨‍🍳', 'hat', 108, '#fffaf1', '#dd6b6b', 'chef', ''],
  ['graduationCap', 'Mũ tốt nghiệp', '🎓', 'hat', 135, '#45435c', '#f1c84f', 'graduation', '★'],
  ['aviatorCap', 'Mũ phi công', '🛩️', 'hat', 145, '#956e4e', '#e7c583', 'aviator', ''],
  ['redBow', 'Nơ đỏ', '🎀', 'hat', 68, '#e65776', '#ffd4dd', 'bow', ''],
  ['raincoat', 'Áo mưa', '🌧️', 'outfit', 135, '#f1c840', '#fff2a1', 'coat', '☂'],
  ['sweater', 'Áo len pastel', '🧶', 'outfit', 125, '#d58caf', '#f7d8e6', 'knit', '♥'],
  ['uniform', 'Đồng phục học sinh', '🎒', 'outfit', 155, '#4879bd', '#fffaf1', 'uniform', '★'],
  ['pajamas', 'Bộ đồ ngủ', '🌙', 'outfit', 120, '#7774bb', '#c9c4f4', 'pajamas', '☾'],
  ['kimono', 'Áo kimono', '🌸', 'outfit', 175, '#d96d83', '#f7c5cf', 'robe', '✿'],
  ['dress', 'Váy công chúa', '👗', 'outfit', 185, '#d77ab5', '#f7c7e4', 'dress', '♥'],
  ['sportsJersey', 'Áo thể thao', '⚽', 'outfit', 145, '#5c9b78', '#e9f4d5', 'jersey', '7'],
  ['detectiveCoat', 'Áo thám tử', '🕵️', 'outfit', 165, '#9d7957', '#ead8b8', 'coat', '✦'],
  ['astronautSuit', 'Đồ phi hành gia', '🚀', 'outfit', 195, '#d9e3ed', '#6c86af', 'uniform', '✦'],
  ['pirateVest', 'Áo hải tặc', '🏴‍☠️', 'outfit', 170, '#7b4851', '#f1d9b0', 'vest', '☠'],
  ['overalls', 'Quần yếm', '👖', 'outfit', 135, '#6687c8', '#d7e5ff', 'overalls', '♥'],
  ['knitSweater', 'Áo len cổ lọ', '🧣', 'outfit', 130, '#d6814f', '#f4d4a0', 'knit', '✿'],
  ['tuxedo', 'Bộ vest lịch lãm', '🤵', 'outfit', 210, '#45434d', '#fffaf1', 'tuxedo', '◆'],
  ['beeCostume', 'Bộ đồ ong vàng', '🐝', 'outfit', 155, '#e5b638', '#433c43', 'striped', '♥'],
  ['strawberryCostume', 'Bộ đồ dâu tây', '🍓', 'outfit', 165, '#df6774', '#91b76c', 'dress', '●'],
  ['redScarf', 'Khăn choàng đỏ', '🧣', 'scarf', 72, '#c94c58', '#f3c2a8', 'scarf', ''],
  ['roundGlasses', 'Kính tròn', '👓', 'glasses', 88, '#6c7594', '#d8e8f4', 'round', ''],
  ['sunglasses', 'Kính râm', '🕶️', 'glasses', 98, '#393b54', '#8cc4cc', 'sun', ''],
  ['starGlasses', 'Kính ngôi sao', '🤓', 'glasses', 105, '#d28c44', '#f7d563', 'star', ''],
  ['monocle', 'Kính một mắt', '🧐', 'glasses', 115, '#c49b4c', '#f6df9e', 'mono', ''],
  ['flowerClip', 'Kẹp tóc hoa', '🌺', 'headband', 65, '#d55d8a', '#f6d276', 'flower', '✿'],
  ['blueHeadband', 'Băng đô xanh', '💠', 'headband', 70, '#518ac8', '#d1e8fb', 'band', ''],
  ['heartCollar', 'Vòng cổ trái tim', '💗', 'collar', 90, '#dc6a91', '#ffd3df', 'heart', '♥'],
  ['pearlCollar', 'Vòng cổ ngọc trai', '📿', 'collar', 115, '#eee5d9', '#b98f73', 'pearl', '●'],
  ['goldenChain', 'Dây chuyền vàng', '✨', 'collar', 130, '#e0b84c', '#fff0a2', 'chain', '★'],
  ['angelWings', 'Cánh thiên thần', '🪽', 'back', 150, '#eeeaf8', '#c6b7e7', 'wings', ''],
  ['fairyWings', 'Cánh tiên lấp lánh', '🧚', 'back', 165, '#83cfca', '#d3a9e8', 'wings', '✦'],
  ['miniBackpack', 'Ba lô mini', '🎒', 'backpack', 125, '#e08b55', '#f4d397', 'bag', '★'],
  ['headphones', 'Tai nghe mèo', '🎧', 'headphones', 135, '#8a6ac1', '#e5c4ef', 'audio', '♪'],
  ['tailRibbon', 'Nơ đuôi', '🎀', 'tail', 68, '#e65f80', '#ffd7df', 'ribbon', '♥'],
  ['pawBoots', 'Giày chân mèo', '🐾', 'shoes', 108, '#836bb7', '#eadcf5', 'boots', ''],
].map(([id, name, emoji, slot, price, color, accent, style, mark]) => ({
  id, name, emoji, type: 'wear', slot, price, color, accent, style, mark,
}));

const EXTRA_DECOR = [
  ['heartCushion', 'Gối trái tim', '💝', 55], ['scratchingPost', 'Trụ cào móng', '🪵', 95],
  ['catTree', 'Cây leo cho mèo', '🌳', 180], ['windowPerch', 'Bệ cửa sổ', '🪟', 115],
  ['fishTank', 'Bể cá mini', '🐠', 160], ['readingLamp', 'Đèn đọc sách', '🛋️', 85],
  ['curtains', 'Rèm cửa hoa', '🪟', 105], ['bookshelf', 'Kệ sách nhỏ', '📚', 135],
  ['wallClock', 'Đồng hồ treo tường', '🕰️', 90], ['softRug', 'Thảm lông mềm', '🧶', 120],
  ['playTunnel', 'Đường hầm vui chơi', '🌀', 145], ['catHouse', 'Nhà gỗ của Miu', '🏠', 175],
  ['ballPit', 'Hồ bóng sắc màu', '🔵', 155], ['climbingShelf', 'Kệ leo tường', '🪜', 130],
  ['cloudBed', 'Giường mây', '☁️', 165], ['miniSofa', 'Sofa tí hon', '🛋️', 150],
  ['flowerBasket', 'Giỏ hoa nhỏ', '💐', 82], ['starWall', 'Đèn sao treo tường', '🌟', 95],
  ['nightLight', 'Đèn ngủ hình trăng', '🌙', 88], ['wickerBasket', 'Giỏ nằm đan mây', '🧺', 100],
  ['hammock', 'Võng cửa sổ', '🪢', 112], ['cardboardBox', 'Hộp giấy khám phá', '📦', 48],
  ['cityWindow', 'Khung cửa ngắm phố', '🏙️', 125], ['waterFountain', 'Đài nước cho mèo', '⛲', 145],
  ['toyMouse', 'Chuột bông đồ chơi', '🐭', 58], ['puzzleFeeder', 'Đồ chơi tìm thức ăn', '🧩', 105],
  ['photoFrame', 'Khung ảnh đáng yêu', '🖼️', 72], ['moonLamp', 'Đèn trăng phát sáng', '🌜', 98],
  ['rainbowRug', 'Thảm cầu vồng', '🌈', 138], ['hangingVine', 'Dây leo trang trí', '🍃', 68],
  ['starCurtain', 'Rèm sao lấp lánh', '✨', 108], ['miniTent', 'Lều vải nhỏ', '⛺', 120],
  ['catCave', 'Hang trú ẩn', '🕳️', 132], ['pinkCushion', 'Gối hồng êm ái', '🩷', 52],
  ['miniBookshelf', 'Tủ sách tí hon', '📖', 118], ['scratchBoard', 'Bảng cào móng', '🐾', 76],
  ['paperLantern', 'Đèn lồng giấy', '🏮', 92],
].map(([id, name, emoji, price]) => ({ id, name, emoji, type: 'decor', price }));

const CATALOG = [
  { id: 'kibble', name: 'Thức ăn hạt', emoji: '🥣', type: 'food', price: 30, fullness: 25 },
  { id: 'fish', name: 'Cá ngừ', emoji: '🐟', type: 'food', price: 50, fullness: 40 },
  { id: 'treat', name: 'Bánh thưởng', emoji: '🍪', type: 'food', price: 60, fullness: 15 },
  ...EXTRA_FOODS,
  { id: 'hoodie', name: 'Áo hoodie', emoji: '🧥', type: 'wear', slot: 'outfit', price: 140, color: '#5389d7', accent: '#f7f2eb', style: 'hoodie', mark: '♥' },
  { id: 'sailor', name: 'Áo thủy thủ', emoji: '👕', type: 'wear', slot: 'outfit', price: 180, color: '#4778ba', accent: '#fffaf1', style: 'sailor', mark: '♥' },
  { id: 'cap', name: 'Mũ mèo', emoji: '🧢', type: 'wear', slot: 'hat', price: 90, color: '#4387e0', accent: '#70a9f0', style: 'cap', mark: '♥' },
  { id: 'bell', name: 'Vòng cổ chuông', emoji: '🔔', type: 'wear', slot: 'collar', price: 110, color: '#d49b37', accent: '#f2c64f', style: 'bell', mark: '' },
  { id: 'bed', name: 'Ổ nằm êm', emoji: '🛏️', type: 'decor', price: 120 },
  { id: 'plant', name: 'Chậu cây nhỏ', emoji: '🪴', type: 'decor', price: 80 },
  { id: 'toy', name: 'Cuộn len', emoji: '🧶', type: 'decor', price: 70 },
  ...EXTRA_WEAR,
  ...EXTRA_DECOR,
];

function wearableArtwork(item) {
  const { id, slot, color, accent, style, mark } = item;
  const label = mark ? `<text x="142" y="51" text-anchor="middle" font-size="17" font-family="sans-serif">${mark}</text>` : '';
  if (slot === 'outfit') {
    const shape = style === 'dress'
      ? 'M91 195 Q112 180 121 184 L163 184 Q178 180 195 195 L207 253 Q142 243 77 253Z'
      : 'M86 194 Q101 180 119 180 Q142 201 165 180 Q183 180 199 194 L204 250 Q143 239 80 250Z';
    const detail = style === 'sailor'
      ? '<path d="M116 185 L142 206 L168 185 L158 218 L142 211 L126 218Z" fill="#fffaf1"/><path d="M132 202 Q142 196 152 202 L148 215 L142 220 L136 215Z" fill="#df5570"/>'
      : style === 'hoodie'
        ? `<path d="M118 185 Q142 205 166 185 L158 199 Q142 211 126 199Z" fill="${accent}"/><path d="M126 218 Q142 212 158 218 L155 237 Q142 241 129 237Z" fill="${accent}" opacity=".5"/><path d="M137 201 L133 220 M147 201 L151 220" stroke="#fff0c4" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M118 186 Q142 201 166 186 L159 204 Q142 214 125 204Z" fill="${accent}"/>`;
    return `<g data-item="${id}"><path d="${shape}" fill="${color}" stroke="${accent}" stroke-width="4"/>${detail}${label}</g>`;
  }
  if (slot === 'hat') {
    let shape;
    if (style === 'beret') shape = `<path d="M99 56 Q106 22 145 22 Q174 24 185 54 Q150 66 99 56Z M130 22 Q135 12 148 15" fill="${color}" stroke="${accent}" stroke-width="4"/>`;
    else if (style === 'bucket') shape = `<path d="M108 29 Q142 10 176 29 L184 57 Q145 66 101 57Z M95 57 Q142 68 194 56 Q185 73 143 72 Q108 71 95 57Z" fill="${color}" stroke="${accent}" stroke-width="4"/>`;
    else if (style === 'crown') shape = `<path d="M101 57 L108 27 L128 43 L143 17 L158 43 L178 27 L185 57Z" fill="${color}" stroke="${accent}" stroke-width="4"/>`;
    else if (style === 'wizard') shape = `<path d="M108 57 L143 10 L179 57Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M101 57 Q143 68 187 57 L181 69 Q143 77 107 69Z" fill="${color}" stroke="${accent}" stroke-width="3"/>`;
    else if (style === 'beanie') shape = `<path d="M105 56 Q105 18 143 18 Q181 18 181 56Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M104 48 Q142 55 182 48 L182 62 Q143 70 103 62Z" fill="${accent}"/>`;
    else if (style === 'chef') shape = `<path d="M109 51 Q91 30 112 27 Q112 6 137 20 Q155 4 169 26 Q192 25 176 52Z" fill="${color}" stroke="${accent}" stroke-width="4"/>`;
    else if (style === 'graduation') shape = `<path d="M91 40 L143 17 L196 40 L143 60Z" fill="${color}" stroke="${accent}" stroke-width="3"/><path d="M113 49 L113 62 Q143 78 173 62 L173 49" fill="${color}" stroke="${accent}" stroke-width="3"/>`;
    else if (style === 'flower') shape = `<path d="M101 56 Q107 23 143 21 Q180 23 185 56Z" fill="${color}" stroke="${accent}" stroke-width="4"/><circle cx="142" cy="27" r="13" fill="${accent}"/>`;
    else if (style === 'bow') shape = `<path d="M140 47 Q121 24 106 34 Q104 51 139 57 Q121 65 108 77 Q129 84 143 61 Q159 84 180 77 Q165 62 147 57 Q181 50 178 34 Q159 24 140 47Z" fill="${color}" stroke="${accent}" stroke-width="3"/>`;
    else if (style === 'strawberry') shape = `<path d="M105 56 Q108 20 143 18 Q177 20 181 56Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M131 23 Q143 8 155 23" fill="none" stroke="#66965b" stroke-width="6" stroke-linecap="round"/>`;
    else if (style === 'animal') shape = `<path d="M105 56 Q104 25 143 20 Q182 25 181 56Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M113 33 L104 8 L132 27 M153 27 L182 8 L173 36" fill="${color}" stroke="${accent}" stroke-width="4" stroke-linejoin="round"/>`;
    else if (style === 'aviator') shape = `<path d="M105 54 Q109 23 143 21 Q177 23 181 54Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M100 54 Q143 66 189 54" fill="none" stroke="${accent}" stroke-width="6"/>`;
    else shape = `<path d="M103 57 C106 30 122 18 144 18 C166 18 181 32 183 56 Q145 66 103 57Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M94 56 Q143 71 195 55 Q181 73 143 72 Q112 70 94 56Z" fill="${accent}" stroke="${color}" stroke-width="3"/>`;
    return `<g data-item="${id}">${shape}${label}</g>`;
  }
  if (slot === 'collar') {
    const pendant = style === 'bell'
      ? `<path d="M134 198 Q142 193 150 198 L148 211 Q142 217 136 211Z" fill="${accent}" stroke="${color}" stroke-width="2"/>`
      : `<path d="M136 198 Q142 191 148 198 L142 208Z" fill="${accent}" stroke="${color}" stroke-width="2"/>`;
    return `<g data-item="${id}"><path d="M105 186 Q142 205 179 186" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>${pendant}<circle cx="142" cy="204" r="2" fill="${color}"/></g>`;
  }
  if (slot === 'glasses') {
    const shape = style === 'mono'
      ? `<circle cx="101" cy="124" r="23" fill="none" stroke="${color}" stroke-width="5"/><path d="M124 124 L142 120" stroke="${color}" stroke-width="4"/>`
      : `<rect x="77" y="102" width="48" height="42" rx="${style === 'star' ? 8 : 18}" fill="${style === 'sun' ? '#302e47' : 'none'}" fill-opacity=".72" stroke="${color}" stroke-width="5"/><rect x="157" y="102" width="48" height="42" rx="${style === 'star' ? 8 : 18}" fill="${style === 'sun' ? '#302e47' : 'none'}" fill-opacity=".72" stroke="${color}" stroke-width="5"/><path d="M125 117 Q141 108 157 117" fill="none" stroke="${color}" stroke-width="5"/>`;
    return `<g data-item="${id}">${shape}</g>`;
  }
  if (slot === 'scarf') return `<g data-item="${id}"><path d="M105 185 Q142 205 179 185 L174 198 Q142 216 110 198Z" fill="${color}" stroke="${accent}" stroke-width="3"/><path d="M147 199 L160 232 L143 224Z" fill="${color}" stroke="${accent}" stroke-width="2"/></g>`;
  if (slot === 'headband') return `<g data-item="${id}"><path d="M68 89 Q142 49 214 89" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/><circle cx="185" cy="66" r="10" fill="${accent}"/><circle cx="185" cy="66" r="4" fill="${color}"/></g>`;
  if (slot === 'back') return `<g data-item="${id}"><path d="M91 197 Q45 166 55 208 Q64 231 102 221Z M193 197 Q239 166 229 208 Q220 231 182 221Z" fill="${color}" stroke="${accent}" stroke-width="4"/></g>`;
  if (slot === 'backpack') return `<g data-item="${id}"><path d="M183 194 Q210 186 216 205 L213 243 L188 247Z" fill="${color}" stroke="${accent}" stroke-width="4"/><path d="M190 220 L211 220 L210 238 L189 238Z" fill="${accent}"/></g>`;
  if (slot === 'headphones') return `<g data-item="${id}"><path d="M78 105 Q79 39 142 38 Q205 39 205 105" fill="none" stroke="${color}" stroke-width="9"/><rect x="69" y="98" width="21" height="42" rx="9" fill="${accent}" stroke="${color}" stroke-width="4"/><rect x="194" y="98" width="21" height="42" rx="9" fill="${accent}" stroke="${color}" stroke-width="4"/></g>`;
  if (slot === 'tail') return `<g data-item="${id}"><path d="M33 196 Q40 179 55 181" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round"/><path d="M37 185 L50 192 M37 192 L50 184" stroke="${accent}" stroke-width="4"/></g>`;
  if (slot === 'shoes') return `<g data-item="${id}"><ellipse cx="91" cy="265" rx="29" ry="15" fill="${color}" stroke="${accent}" stroke-width="3"/><ellipse cx="140" cy="268" rx="29" ry="15" fill="${color}" stroke="${accent}" stroke-width="3"/><ellipse cx="188" cy="265" rx="29" ry="15" fill="${color}" stroke="${accent}" stroke-width="3"/></g>`;
  if (slot === 'brooch') return `<g data-item="${id}"><circle cx="173" cy="216" r="12" fill="${color}" stroke="${accent}" stroke-width="3"/><text x="173" y="222" text-anchor="middle" font-size="14" font-family="sans-serif">${mark || '★'}</text></g>`;
  return '';
}

const QUESTION_BANK_SIZE = 10000;
const DAILY_QUESTION_COUNT = 10;
const SOCIAL_TOPIC_COUNT = 10;
const QUESTIONS_PER_SOCIAL_TOPIC = QUESTION_BANK_SIZE / SOCIAL_TOPIC_COUNT;

const BASE_VOCABULARY = [
  ['cat', 'con mèo'], ['dog', 'con chó'], ['bird', 'con chim'], ['rabbit', 'con thỏ'], ['horse', 'con ngựa'],
  ['cow', 'con bò'], ['duck', 'con vịt'], ['fish', 'con cá'], ['turtle', 'con rùa'], ['butterfly', 'con bướm'],
  ['apple', 'quả táo'], ['banana', 'quả chuối'], ['orange', 'quả cam'], ['grape', 'quả nho'], ['lemon', 'quả chanh'],
  ['mango', 'quả xoài'], ['watermelon', 'quả dưa hấu'], ['peach', 'quả đào'], ['pear', 'quả lê'], ['strawberry', 'quả dâu tây'],
  ['book', 'quyển sách'], ['pencil', 'cây bút chì'], ['pen', 'cây bút mực'], ['notebook', 'quyển vở'], ['ruler', 'cây thước'],
  ['schoolbag', 'chiếc cặp sách'], ['desk', 'cái bàn học'], ['chair', 'cái ghế'], ['classroom', 'phòng học'], ['teacher', 'giáo viên'],
  ['student', 'học sinh'], ['school', 'ngôi trường'], ['library', 'thư viện'], ['lesson', 'bài học'], ['worksheet', 'phiếu bài tập'],
  ['house', 'ngôi nhà'], ['window', 'cửa sổ'], ['door', 'cánh cửa'], ['kitchen', 'nhà bếp'], ['bedroom', 'phòng ngủ'],
  ['garden', 'khu vườn'], ['flower', 'bông hoa'], ['tree', 'cái cây'], ['river', 'dòng sông'], ['mountain', 'ngọn núi'],
  ['sun', 'mặt trời'], ['moon', 'mặt trăng'], ['star', 'ngôi sao'], ['cloud', 'đám mây'], ['rain shower', 'cơn mưa rào'],
  ['shirt', 'cái áo sơ mi'], ['jacket', 'cái áo khoác'], ['dress', 'cái váy'], ['shoe', 'chiếc giày'], ['hat', 'cái mũ'],
  ['clock', 'cái đồng hồ'], ['phone', 'điện thoại'], ['computer', 'máy tính'], ['camera', 'máy ảnh'], ['key', 'chiếc chìa khóa'],
  ['glass', 'cái ly'], ['mug', 'cái cốc có quai'], ['loaf', 'ổ bánh mì'], ['bowl', 'cái bát'], ['egg', 'quả trứng'],
  ['sandwich', 'bánh mì kẹp'], ['cake', 'miếng bánh ngọt'], ['soup', 'bát súp'], ['carrot', 'củ cà rốt'], ['potato', 'củ khoai tây'],
  ['bus', 'chiếc xe buýt'], ['bicycle', 'chiếc xe đạp'], ['train', 'đoàn tàu'], ['airplane', 'máy bay'], ['boat', 'con thuyền'],
  ['street', 'con phố'], ['market', 'khu chợ'], ['hospital', 'bệnh viện'], ['park', 'công viên'], ['beach', 'bãi biển'],
  ['friend', 'người bạn'], ['family', 'gia đình'], ['mother', 'mẹ'], ['father', 'bố'], ['sister', 'chị gái'],
  ['brother', 'anh trai'], ['baby', 'em bé'], ['doctor', 'bác sĩ'], ['farmer', 'người nông dân'], ['artist', 'nghệ sĩ'],
  ['song', 'bài hát'], ['picture', 'bức tranh'], ['ball', 'quả bóng'], ['doll', 'con búp bê'], ['toy', 'món đồ chơi'],
  ['pillow', 'cái gối'], ['blanket', 'tấm chăn'], ['basket', 'cái giỏ'], ['bottle', 'cái chai'], ['spoon', 'cái thìa'],
];

const EXTRA_VOCABULARY = [
  ['lion', 'sư tử'], ['tiger', 'hổ'], ['elephant', 'voi'], ['giraffe', 'hươu cao cổ'], ['zebra', 'ngựa vằn'],
  ['monkey', 'khỉ'], ['panda', 'gấu trúc'], ['bear', 'gấu'], ['wolf', 'sói'], ['fox', 'cáo'],
  ['deer', 'hươu'], ['goat', 'dê'], ['sheep', 'cừu'], ['pig', 'lợn'], ['chicken', 'gà'],
  ['rooster', 'gà trống'], ['goose', 'ngỗng'], ['swan', 'thiên nga'], ['eagle', 'đại bàng'], ['parrot', 'vẹt'],
  ['owl', 'cú mèo'], ['penguin', 'chim cánh cụt'], ['dolphin', 'cá heo'], ['whale', 'cá voi'], ['shark', 'cá mập'],
  ['octopus', 'bạch tuộc'], ['crab', 'cua'], ['lobster', 'tôm hùm'], ['frog', 'ếch'], ['snake', 'rắn'],
  ['lizard', 'thằn lằn'], ['crocodile', 'cá sấu'], ['kangaroo', 'chuột túi'], ['koala', 'gấu koala'], ['camel', 'lạc đà'],
  ['donkey', 'lừa'], ['hedgehog', 'nhím'], ['squirrel', 'sóc'], ['hamster', 'chuột hamster'], ['mouse', 'chuột'],
  ['avocado', 'quả bơ'], ['pineapple', 'quả dứa'], ['kiwi', 'quả kiwi'], ['coconut', 'quả dừa'], ['papaya', 'quả đu đủ'],
  ['cherry', 'quả anh đào'], ['plum', 'quả mận'], ['blueberry', 'quả việt quất'], ['raspberry', 'quả mâm xôi'], ['melon', 'quả dưa'],
  ['cucumber', 'quả dưa chuột'], ['tomato', 'quả cà chua'], ['onion', 'củ hành'], ['clove of garlic', 'nhánh tỏi'], ['pepper', 'quả ớt'],
  ['cabbage', 'bắp cải'], ['head of lettuce', 'cây xà lách'], ['leaf of spinach', 'lá rau bina'], ['broccoli', 'bông cải xanh'], ['cauliflower', 'súp lơ trắng'],
  ['pumpkin', 'quả bí ngô'], ['ear of corn', 'bắp ngô'], ['bean', 'hạt đậu'], ['pea', 'hạt đậu Hà Lan'], ['mushroom', 'cây nấm'],
  ['radish', 'củ cải'], ['beet', 'củ dền'], ['celery', 'cần tây'], ['zucchini', 'bí ngòi'], ['eggplant', 'cà tím'],
  ['olive', 'quả ô liu'], ['almond', 'hạt hạnh nhân'], ['walnut', 'quả óc chó'], ['peanut', 'hạt lạc'], ['apricot', 'quả mơ'],
  ['pomegranate', 'quả lựu'], ['grapefruit', 'quả bưởi'], ['fig', 'quả sung'], ['date', 'quả chà là'], ['turnip', 'củ cải tròn'],
  ['cookie', 'chiếc bánh quy'], ['biscuit', 'chiếc bánh bích quy'], ['cracker', 'chiếc bánh giòn'], ['pizza', 'miếng pizza'], ['burger', 'chiếc bánh mì kẹp thịt'],
  ['noodle', 'sợi mì'], ['dumpling', 'chiếc bánh bao'], ['pancake', 'chiếc bánh kếp'], ['waffle', 'chiếc bánh quế'], ['steak', 'miếng bít tết'],
  ['sausage', 'xúc xích'], ['slice of bacon', 'lát thịt xông khói'], ['meatball', 'viên thịt'], ['hotdog', 'chiếc xúc xích kẹp bánh mì'], ['salad', 'đĩa rau trộn'],
  ['taco', 'chiếc bánh taco'], ['burrito', 'chiếc bánh burrito'], ['piece of sushi', 'miếng sushi'], ['bowl of cereal', 'bát ngũ cốc'], ['cup of yogurt', 'cốc sữa chua'],
  ['lollipop', 'chiếc kẹo mút'], ['cupcake', 'chiếc bánh cupcake'], ['muffin', 'chiếc bánh muffin'], ['donut', 'chiếc bánh donut'], ['pie', 'miếng bánh pie'],
  ['pudding', 'cốc bánh pudding'], ['bag of popcorn', 'túi bỏng ngô'], ['pretzel', 'chiếc bánh pretzel'], ['pickle', 'quả dưa muối'], ['cinnamon roll', 'cuộn bánh quế'],
  ['teapot', 'ấm trà'], ['teacup', 'tách trà'], ['thermos', 'bình giữ nhiệt'], ['napkin', 'khăn ăn'], ['fork', 'cái nĩa'],
  ['knife', 'con dao'], ['chopstick', 'chiếc đũa'], ['tray', 'cái khay'], ['salt shaker', 'lọ muối'], ['spice jar', 'lọ gia vị'],
  ['blackboard', 'bảng đen'], ['whiteboard', 'bảng trắng'], ['piece of chalk', 'viên phấn'], ['marker', 'bút đánh dấu'], ['eraser', 'cục tẩy'],
  ['sharpener', 'đồ gọt bút chì'], ['textbook', 'sách giáo khoa'], ['dictionary', 'từ điển'], ['workbook', 'sách bài tập'], ['folder', 'bìa đựng tài liệu'],
  ['envelope', 'phong bì'], ['stapler', 'cái dập ghim'], ['glue stick', 'thỏi keo dán'], ['calculator', 'máy tính bỏ túi'], ['laptop', 'máy tính xách tay'],
  ['tablet', 'máy tính bảng'], ['keyboard', 'bàn phím'], ['computer mouse', 'chuột máy tính'], ['monitor', 'màn hình máy tính'], ['printer', 'máy in'],
  ['projector', 'máy chiếu'], ['globe', 'quả địa cầu'], ['compass', 'la bàn'], ['protractor', 'thước đo góc'], ['lunchbox', 'hộp cơm'],
  ['pencil case', 'hộp bút'], ['crayon', 'bút sáp màu'], ['paintbrush', 'cọ vẽ'], ['easel', 'giá vẽ'], ['clipboard', 'bảng kẹp giấy'],
  ['badge', 'huy hiệu'], ['diploma', 'bằng tốt nghiệp'], ['certificate', 'giấy chứng nhận'], ['desk lamp', 'đèn bàn'], ['timetable', 'thời khóa biểu'],
  ['sofa', 'ghế sofa'], ['armchair', 'ghế bành'], ['table', 'cái bàn'], ['cupboard', 'tủ đựng đồ'], ['wardrobe', 'tủ quần áo'],
  ['drawer', 'ngăn kéo'], ['shelf', 'kệ'], ['mirror', 'gương'], ['carpet', 'tấm thảm'], ['curtain', 'tấm rèm'],
  ['chandelier', 'đèn chùm'], ['refrigerator', 'tủ lạnh'], ['oven', 'lò nướng'], ['stove', 'bếp'], ['microwave', 'lò vi sóng'],
  ['kettle', 'ấm đun nước'], ['toaster', 'máy nướng bánh mì'], ['faucet', 'vòi nước'], ['bathtub', 'bồn tắm'], ['shower', 'vòi hoa sen'],
  ['toilet', 'bồn cầu'], ['towel', 'khăn tắm'], ['bar of soap', 'bánh xà phòng'], ['toothbrush', 'bàn chải đánh răng'], ['toothpaste', 'tuýp kem đánh răng'],
  ['comb', 'cái lược'], ['hairbrush', 'bàn chải tóc'], ['wallet', 'cái ví'], ['purse', 'ví cầm tay'], ['suitcase', 'va li'],
  ['bucket', 'cái xô'], ['broom', 'cái chổi'], ['mop', 'cây lau nhà'], ['vacuum cleaner', 'máy hút bụi'], ['electric fan', 'quạt điện'],
  ['coat', 'áo khoác dài'], ['sweater', 'áo len'], ['pair of trousers', 'chiếc quần dài'], ['tie', 'cà vạt'], ['scarf', 'khăn quàng cổ'],
  ['glove', 'chiếc găng tay'], ['mitten', 'găng tay liền ngón'], ['sock', 'chiếc tất'], ['belt', 'thắt lưng'], ['skirt', 'chân váy'],
  ['blouse', 'áo kiểu nữ'], ['uniform', 'bộ đồng phục'], ['helmet', 'mũ bảo hiểm'], ['cap', 'mũ lưỡi trai'], ['ring', 'chiếc nhẫn'],
  ['necklace', 'vòng cổ'], ['bracelet', 'vòng tay'], ['earring', 'bông tai'], ['handbag', 'túi xách'], ['slipper', 'chiếc dép lê'],
  ['boot', 'chiếc ủng'], ['sandal', 'chiếc dép sandal'], ['sneaker', 'giày thể thao'], ['raincoat', 'áo mưa'], ['swimsuit', 'đồ bơi'],
  ['pair of pajamas', 'bộ đồ ngủ'], ['watch', 'đồng hồ đeo tay'], ['brooch', 'trâm cài áo'], ['hairpin', 'kẹp tóc'], ['apron', 'tạp dề'],
  ['taxi', 'xe taxi'], ['truck', 'xe tải'], ['van', 'xe tải nhỏ'], ['motorcycle', 'xe máy'], ['scooter', 'xe tay ga'],
  ['subway', 'tàu điện ngầm'], ['ship', 'con tàu'], ['ferry', 'phà'], ['yacht', 'du thuyền'], ['helicopter', 'máy bay trực thăng'],
  ['rocket', 'tên lửa'], ['tractor', 'máy kéo'], ['ambulance', 'xe cứu thương'], ['fire engine', 'xe cứu hỏa'], ['police car', 'xe cảnh sát'],
  ['tram', 'xe điện'], ['sailboat', 'thuyền buồm'], ['canoe', 'xuồng canoe'], ['kayak', 'thuyền kayak'], ['wagon', 'xe ngựa kéo'],
  ['carriage', 'xe ngựa'], ['cart', 'xe đẩy'], ['elevator', 'thang máy'], ['escalator', 'thang cuốn'], ['robot', 'người máy'],
  ['drone', 'máy bay không người lái'], ['engine', 'động cơ'], ['wheel', 'bánh xe'], ['tire', 'lốp xe'], ['bridge', 'cây cầu'],
  ['tunnel', 'đường hầm'], ['highway', 'đường cao tốc'], ['station', 'nhà ga'], ['airport', 'sân bay'], ['harbor', 'bến cảng'],
  ['bakery', 'tiệm bánh'], ['bookstore', 'hiệu sách'], ['museum', 'bảo tàng'], ['cinema', 'rạp chiếu phim'], ['theater', 'nhà hát'],
  ['restaurant', 'nhà hàng'], ['cafe', 'quán cà phê'], ['hotel', 'khách sạn'], ['motel', 'nhà nghỉ'], ['bank', 'ngân hàng'],
  ['post office', 'bưu điện'], ['police station', 'đồn cảnh sát'], ['fire station', 'trạm cứu hỏa'], ['church', 'nhà thờ'], ['temple', 'ngôi đền'],
  ['mosque', 'thánh đường Hồi giáo'], ['stadium', 'sân vận động'], ['gym', 'phòng tập thể dục'], ['swimming pool', 'hồ bơi'], ['zoo', 'sở thú'],
  ['factory', 'nhà máy'], ['office', 'văn phòng'], ['playground', 'sân chơi'], ['university', 'trường đại học'], ['college', 'trường cao đẳng'],
  ['laboratory', 'phòng thí nghiệm'], ['art gallery', 'phòng trưng bày nghệ thuật'], ['supermarket', 'siêu thị'], ['pharmacy', 'hiệu thuốc'], ['castle', 'lâu đài'],
  ['palace', 'cung điện'], ['tower', 'tòa tháp'], ['lighthouse', 'ngọn hải đăng'], ['monument', 'đài tưởng niệm'], ['fountain', 'đài phun nước'],
  ['forest', 'khu rừng'], ['jungle', 'rừng rậm'], ['desert', 'sa mạc'], ['valley', 'thung lũng'], ['hill', 'ngọn đồi'],
  ['island', 'hòn đảo'], ['lake', 'cái hồ'], ['pond', 'ao nhỏ'], ['waterfall', 'thác nước'], ['ocean', 'đại dương'],
  ['coast', 'bờ biển'], ['cave', 'hang động'], ['volcano', 'núi lửa'], ['glacier', 'sông băng'], ['canyon', 'hẻm núi'],
  ['meadow', 'đồng cỏ'], ['path', 'lối đi'], ['rock', 'tảng đá'], ['shell', 'vỏ sò'], ['leaf', 'chiếc lá'],
  ['branch', 'cành cây'], ['root', 'rễ cây'], ['seed', 'hạt giống'], ['bush', 'bụi cây'], ['cactus', 'cây xương rồng'],
  ['rose', 'bông hồng'], ['tulip', 'hoa tulip'], ['sunflower', 'hoa hướng dương'], ['daisy', 'hoa cúc'], ['oak', 'cây sồi'],
  ['pine tree', 'cây thông'],   ['snowflake', 'bông tuyết'], ['rainbow', 'cầu vồng'], ['clap of thunder', 'tiếng sấm'], ['bolt of lightning', 'tia chớp'],
  ['breeze', 'làn gió nhẹ'], ['storm', 'cơn bão'], ['snowman', 'người tuyết'], ['icicle', 'nhũ băng'], ['raindrop', 'giọt mưa'],
  ['nurse', 'y tá'], ['chef', 'đầu bếp'], ['pilot', 'phi công'], ['driver', 'tài xế'], ['singer', 'ca sĩ'],
  ['dancer', 'vũ công'], ['actor', 'diễn viên'], ['writer', 'nhà văn'], ['painter', 'họa sĩ'], ['engineer', 'kỹ sư'],
  ['dentist', 'nha sĩ'], ['firefighter', 'lính cứu hỏa'], ['police officer', 'cảnh sát'], ['scientist', 'nhà khoa học'], ['astronaut', 'phi hành gia'],
  ['lawyer', 'luật sư'], ['judge', 'thẩm phán'], ['mechanic', 'thợ máy'], ['baker', 'thợ làm bánh'], ['waiter', 'bồi bàn'],
  ['photographer', 'nhiếp ảnh gia'], ['musician', 'nhạc công'], ['coach', 'huấn luyện viên'], ['captain', 'đội trưởng'], ['king', 'nhà vua'],
  ['queen', 'nữ hoàng'], ['prince', 'hoàng tử'], ['princess', 'công chúa'], ['neighbor', 'người hàng xóm'], ['cousin', 'anh chị em họ'],
  ['uncle', 'chú'], ['aunt', 'cô'], ['grandfather', 'ông'], ['grandmother', 'bà'], ['classmate', 'bạn cùng lớp'],
  ['teammate', 'đồng đội'], ['visitor', 'khách tham quan'], ['customer', 'khách hàng'], ['gardener', 'người làm vườn'], ['carpenter', 'thợ mộc'],
  ['magazine', 'tạp chí'], ['newspaper', 'tờ báo'], ['comic', 'truyện tranh'], ['novel', 'tiểu thuyết'], ['poem', 'bài thơ'],
  ['calendar', 'lịch'], ['passport', 'hộ chiếu'], ['postcard', 'bưu thiếp'], ['stamp', 'con tem'], ['journal', 'nhật ký'],
  ['pocket', 'cái túi áo'], ['button', 'cái khuy áo'], ['zipper', 'khóa kéo'], ['crown', 'vương miện'], ['mask', 'mặt nạ'],
  ['costume', 'bộ hóa trang'], ['suit', 'bộ com lê'], ['sweatshirt', 'áo nỉ'], ['umbrella', 'chiếc ô'], ['pocket watch', 'đồng hồ bỏ túi'],
  ['flashlight', 'đèn pin'], ['lantern', 'đèn lồng'], ['telescope', 'kính viễn vọng'], ['microscope', 'kính hiển vi'], ['trophy', 'chiếc cúp'],
  ['medal', 'huy chương'], ['bell', 'cái chuông'], ['whistle', 'cái còi'], ['map', 'tấm bản đồ'], ['keychain', 'móc chìa khóa'],
];

const VOCABULARY = [...BASE_VOCABULARY, ...EXTRA_VOCABULARY];

const FLASH_ILLUSTRATIONS = {
  cat: '🐈', dog: '🐕', bird: '🐦', rabbit: '🐇', horse: '🐎', cow: '🐄', duck: '🦆', fish: '🐟',
  turtle: '🐢', butterfly: '🦋', apple: '🍎', banana: '🍌', orange: '🍊', grape: '🍇', lemon: '🍋',
  mango: '🥭', watermelon: '🍉', peach: '🍑', pear: '🍐', strawberry: '🍓', book: '📚', pencil: '✏️',
  pen: '🖊️', notebook: '📒', ruler: '📏', schoolbag: '🎒', desk: '🪑', chair: '🪑', classroom: '🏫',
  teacher: '👩‍🏫', student: '🧑‍🎓', school: '🏫', library: '📖', house: '🏠', window: '🪟', door: '🚪',
  kitchen: '🍳', bedroom: '🛏️', garden: '🌷', flower: '🌼', tree: '🌳', river: '🌊', mountain: '⛰️',
  sun: '☀️', moon: '🌙', star: '⭐', cloud: '☁️', 'rain shower': '🌧️', shirt: '👕', jacket: '🧥',
  dress: '👗', shoe: '👞', hat: '🎩', clock: '🕒', phone: '📱', computer: '💻', camera: '📷', key: '🔑',
  glass: '🥛', mug: '☕', loaf: '🍞', bowl: '🥣', egg: '🥚', sandwich: '🥪', cake: '🍰', soup: '🍲',
  carrot: '🥕', potato: '🥔', bus: '🚌', bicycle: '🚲', train: '🚆', airplane: '✈️', boat: '⛵',
  street: '🛣️', market: '🏪', hospital: '🏥', park: '🌳', beach: '🏖️', friend: '🧑‍🤝‍🧑',
  family: '👨‍👩‍👧‍👦', mother: '👩', father: '👨', sister: '👧', brother: '👦', baby: '👶',
  doctor: '🧑‍⚕️', farmer: '🧑‍🌾', artist: '🎨', song: '🎵', picture: '🖼️', ball: '⚽', doll: '🪆',
  toy: '🧸', pillow: '🛏️', blanket: '🧣', basket: '🧺', bottle: '🍼', spoon: '🥄', lion: '🦁',
  tiger: '🐅', elephant: '🐘', giraffe: '🦒', zebra: '🦓', monkey: '🐒', panda: '🐼', bear: '🐻',
  wolf: '🐺', fox: '🦊', deer: '🦌', goat: '🐐', sheep: '🐑', pig: '🐖', chicken: '🐓', rooster: '🐓',
  goose: '🪿', swan: '🦢', eagle: '🦅', parrot: '🦜', owl: '🦉', penguin: '🐧', dolphin: '🐬',
  whale: '🐳', shark: '🦈', octopus: '🐙', crab: '🦀', lobster: '🦞', frog: '🐸', snake: '🐍',
  crocodile: '🐊', kangaroo: '🦘', koala: '🐨', camel: '🐪', hedgehog: '🦔', squirrel: '🐿️',
  hamster: '🐹', mouse: '🐭', avocado: '🥑', pineapple: '🍍', kiwi: '🥝', coconut: '🥥', papaya: '🍈',
  cherry: '🍒', plum: '🫐', blueberry: '🫐', raspberry: '🍓', melon: '🍈', cucumber: '🥒',
  tomato: '🍅', onion: '🧅', garlic: '🧄', pepper: '🌶️', cabbage: '🥬', broccoli: '🥦',
  cauliflower: '🥦', pumpkin: '🎃', corn: '🌽', mushroom: '🍄', cookie: '🍪', biscuit: '🍪',
  pizza: '🍕', burger: '🍔', noodle: '🍜', dumpling: '🥟', pancake: '🥞', waffle: '🧇', steak: '🥩',
  sausage: '🌭', salad: '🥗', taco: '🌮', sushi: '🍣', popcorn: '🍿', teapot: '🫖', teacup: '🍵',
  fork: '🍴', knife: '🔪', chopstick: '🥢', blackboard: '🏫', whiteboard: '📝', chalk: '🖍️',
  marker: '🖊️', eraser: '🧽', textbook: '📚', dictionary: '📖', calculator: '🧮', laptop: '💻',
  tablet: '📱', keyboard: '⌨️', monitor: '🖥️', printer: '🖨️', projector: '📽️', globe: '🌍',
  compass: '🧭', sofa: '🛋️', armchair: '🪑', cupboard: '🗄️', wardrobe: '🚪', mirror: '🪞',
  carpet: '🧶', curtain: '🪟', refrigerator: '🧊', oven: '♨️', stove: '🍳', microwave: '📡',
  bathtub: '🛁', shower: '🚿', towel: '🧻', toothbrush: '🪥', wallet: '👛', suitcase: '🧳',
  coat: '🧥', sweater: '🧶', trousers: '👖', tie: '👔', scarf: '🧣', glove: '🧤', sock: '🧦',
  skirt: '👗', uniform: '🎓', helmet: '⛑️', cap: '🧢', ring: '💍', necklace: '📿', handbag: '👜',
  slipper: '🩴', boot: '🥾', sandal: '🩴', sneaker: '👟', raincoat: '🌧️', swimsuit: '🩱',
  pajamas: '🌙', watch: '⌚', umbrella: '☂️', flashlight: '🔦', lantern: '🏮', telescope: '🔭',
  microscope: '🔬', trophy: '🏆', medal: '🏅', bell: '🔔', whistle: '📣', map: '🗺️', taxi: '🚕',
  truck: '🚚', motorcycle: '🏍️', scooter: '🛵', subway: '🚇', ship: '🚢', ferry: '⛴️', helicopter: '🚁',
  rocket: '🚀', tractor: '🚜', ambulance: '🚑', 'fire engine': '🚒', 'police car': '🚓', bridge: '🌉',
  tunnel: '🚇', station: '🚉', airport: '🛫', harbor: '⚓', bakery: '🥐', bookstore: '📚', museum: '🏛️',
  cinema: '🎬', theater: '🎭', restaurant: '🍽️', cafe: '☕', hotel: '🏨', bank: '🏦',
  'post office': '📮', 'police station': '🚓', 'fire station': '🚒', stadium: '🏟️', gym: '🏋️',
  'swimming pool': '🏊', zoo: '🦒', factory: '🏭', office: '🏢', playground: '🛝',
  university: '🎓', laboratory: '🔬', supermarket: '🛒', pharmacy: '💊', castle: '🏰', palace: '🏛️',
  tower: '🗼', lighthouse: '🗼', forest: '🌲', jungle: '🌴', desert: '🏜️', valley: '🏞️', hill: '⛰️',
  island: '🏝️', lake: '🏞️', pond: '🪷', waterfall: '💦', ocean: '🌊', coast: '🏖️', cave: '🕳️',
  volcano: '🌋', glacier: '🧊', canyon: '🏜️', meadow: '🌾', rock: '🪨', shell: '🐚', leaf: '🍃',
  branch: '🌿', seed: '🌱', cactus: '🌵', rose: '🌹', tulip: '🌷', sunflower: '🌻', daisy: '🌼',
  'pine tree': '🌲', snowflake: '❄️', rainbow: '🌈', thunder: '🌩️', lightning: '⚡', breeze: '🍃',
  storm: '🌪️', snowman: '⛄', raindrop: '💧', nurse: '🧑‍⚕️', chef: '👨‍🍳', pilot: '🧑‍✈️',
  driver: '🚗', singer: '🎤', dancer: '💃', actor: '🎭', writer: '✍️', painter: '🎨', engineer: '🧑‍🔧',
  dentist: '🦷', firefighter: '🧑‍🚒', scientist: '🧑‍🔬', astronaut: '🧑‍🚀', lawyer: '⚖️',
  judge: '⚖️', mechanic: '🧑‍🔧', baker: '🥐', photographer: '📸', musician: '🎸', king: '🤴',
  queen: '👸', prince: '🤴', princess: '👸', neighbor: '🏘️', cousin: '👨‍👩‍👧', uncle: '👨',
  aunt: '👩', grandfather: '👴', grandmother: '👵', classmate: '🧑‍🎓', teammate: '🤝',
  visitor: '🧳', customer: '🛍️', gardener: '🧑‍🌾', carpenter: '🪚', magazine: '📰',
  newspaper: '📰', comic: '💥', novel: '📖', poem: '📝', calendar: '🗓️', passport: '🛂',
  postcard: '💌', stamp: '📮', journal: '📓', crown: '👑', mask: '🎭', suit: '🤵', pocket: '👖',
  button: '🔘', zipper: '🧥', costume: '🥸', pocketwatch: '⌚', keychain: '🔑',
  lesson: '✏️', worksheet: '📝', lizard: '🦎', donkey: '🫏', 'clove of garlic': '🧄',
  'head of lettuce': '🥬', 'leaf of spinach': '🥬', 'ear of corn': '🌽', bean: '🫘', pea: '🫛',
  radish: '🫜', beet: '🫜', celery: '🥬', zucchini: '🥒', eggplant: '🍆', olive: '🫒',
  almond: '🌰', walnut: '🌰', peanut: '🥜', apricot: '🍑', pomegranate: '🍎', grapefruit: '🍊',
  fig: '🍈', date: '🌴', turnip: '🫜', cracker: '🫓', 'slice of bacon': '🥓', meatball: '🧆',
  hotdog: '🌭', burrito: '🌯', 'piece of sushi': '🍣', 'bowl of cereal': '🥣',
  'cup of yogurt': '🥛', lollipop: '🍭', cupcake: '🧁', muffin: '🧁', donut: '🍩', pie: '🥧',
  pudding: '🍮', 'bag of popcorn': '🍿', pretzel: '🥨', pickle: '🥒', 'cinnamon roll': '🥐',
  thermos: '🥤', napkin: '🧻', tray: '🍽️', 'salt shaker': '🧂', 'spice jar': '🫙',
  'piece of chalk': '🖍️', sharpener: '✏️', workbook: '📒', folder: '📁', envelope: '✉️',
  stapler: '📎', 'glue stick': '🧴', 'computer mouse': '🖱️', protractor: '📐', lunchbox: '🍱',
  'pencil case': '✏️', crayon: '🖍️', paintbrush: '🖌️', easel: '🎨', clipboard: '📋',
  badge: '🎖️', diploma: '🎓', certificate: '📜', 'desk lamp': '💡', timetable: '🗓️',
  table: '🪑', drawer: '🗄️', shelf: '🗄️', chandelier: '💡', kettle: '🫖', toaster: '🍞',
  faucet: '🚰', toilet: '🚽', 'bar of soap': '🧼', toothpaste: '🪥', comb: '💇', hairbrush: '🪮',
  purse: '👛', bucket: '🪣', broom: '🧹', mop: '🧹', 'vacuum cleaner': '🧹', 'electric fan': '🪭',
  'pair of trousers': '👖', mitten: '🧤', belt: '🧷', blouse: '👚', bracelet: '📿', earring: '💎',
  'pair of pajamas': '🌙', brooch: '💎', hairpin: '🪮', apron: '🥼', van: '🚐', yacht: '🛥️',
  tram: '🚊', sailboat: '⛵', canoe: '🛶', kayak: '🛶', wagon: '🛒', carriage: '🛞', cart: '🛒',
  elevator: '🛗', escalator: '🛗', robot: '🤖', drone: '🛸', engine: '⚙️', wheel: '🛞',
  tire: '🛞', highway: '🛣️', motel: '🏨', church: '⛪', temple: '🛕', mosque: '🕌',
  college: '🎓', 'art gallery': '🖼️', monument: '🗽', fountain: '⛲', path: '🛤️', root: '🌱',
  bush: '🪴', oak: '🌳', 'clap of thunder': '🌩️', 'bolt of lightning': '⚡', icicle: '🧊',
  'police officer': '👮', waiter: '🧑‍🍽️', coach: '📣', captain: '🧑‍✈️', sweatshirt: '👕',
  'pocket watch': '⌚',
};

const VOCABULARY_WORD_BY_MEANING = new Map(VOCABULARY.map(([word, meaning]) => [meaning, word]));

function flashIllustrationFor(meaning) {
  const word = VOCABULARY_WORD_BY_MEANING.get(meaning);
  if (word && FLASH_ILLUSTRATIONS[word]) return FLASH_ILLUSTRATIONS[word];
  if (/^(con |cá |chú )/i.test(meaning)) return '🐾';
  if (/^(quả |củ |trái |bông |lá |hạt |cành |cây )/i.test(meaning)) return '🌿';
  if (/(áo|váy|quần|mũ|giày|dép|khăn|găng tay|đồng phục)/i.test(meaning)) return '👕';
  if (/(bánh|bát|tách|cốc|miếng|đĩa|thịt|mì|súp|kẹo|xúc xích)/i.test(meaning)) return '🍽️';
  if (/(xe|tàu|thuyền|máy bay|đường cao tốc|nhà ga)/i.test(meaning)) return '🚗';
  if (/(sách|bút|vở|thước|lớp|học|bảng|phấn|giấy)/i.test(meaning)) return '📚';
  if (/(nhà|phòng|cửa|bàn|ghế|tủ|giường|gối|rèm|thảm)/i.test(meaning)) return '🏠';
  if (/(hoa|rừng|núi|sông|biển|mưa|sấm|chớp|gió|tuyết)/i.test(meaning)) return '🌳';
  if (/(người|mẹ|bố|chị|anh|em|ông|bà|bạn|giáo viên|bác sĩ)/i.test(meaning)) return '👤';
  return '🧩';
}

const FLASH_PROMPTS = [
  'Từ “{word}” có nghĩa là gì?', 'Chọn nghĩa tiếng Việt của “{word}”.',
  'Dịch từ “{word}” sang tiếng Việt.', 'Flashcard: {word} → ?',
  'Trong tiếng Việt, “{word}” là từ nào?', 'Hãy nhớ nghĩa của từ “{word}”.',
  'Từ tiếng Anh “{word}” tương ứng với đáp án nào?', 'Tìm bản dịch đúng cho “{word}”.',
  'Bạn gặp từ “{word}”. Nghĩa của từ là gì?', 'Nối từ “{word}” với nghĩa phù hợp.',
  '“{word}” được dịch là gì?', 'Hãy chọn thẻ nghĩa của “{word}”.',
  'Từ nào diễn tả nghĩa của “{word}”?', 'Đáp án tiếng Việt nào khớp với “{word}”?',
  'Ôn từ vựng: “{word}” nghĩa là…', 'Hãy dịch nhanh từ “{word}”.',
  'Bạn hiểu từ “{word}” như thế nào?', 'Chọn cặp nghĩa đúng cho “{word}”.',
  'Nghĩa tiếng Việt nào thuộc về từ “{word}”?', 'Hoàn thành flashcard: {word} = ?',
];

const AUDIO_PROMPTS = [
  ['This is {article} {word}.', 'Đây là {meaning}.'],
  ['I see {article} {word}.', 'Tôi nhìn thấy {meaning}.'],
  ['I found {article} {word}.', 'Tôi đã tìm thấy {meaning}.'],
  ['I have {article} {word}.', 'Tôi có {meaning}.'],
  ['I need {article} {word}.', 'Tôi cần {meaning}.'],
  ['I want {article} {word}.', 'Tôi muốn {meaning}.'],
  ['Please bring {article} {word}.', 'Làm ơn mang đến {meaning}.'],
  ['She has {article} {word}.', 'Cô ấy có {meaning}.'],
  ['He drew {article} {word}.', 'Cậu ấy đã vẽ {meaning}.'],
  ['We bought {article} {word}.', 'Chúng tôi đã mua {meaning}.'],
  ['Where is the {word}?', '{meaning} ở đâu?'],
  ['Can you see the {word}?', 'Bạn có nhìn thấy {meaning} không?'],
  ['The {word} is here.', '{meaning} ở đây.'],
  ['The {word} is new.', '{meaning} còn mới.'],
  ['I like this {word}.', 'Tôi thích {meaning} này.'],
  ['Look at the {word}.', 'Hãy nhìn {meaning}.'],
  ['Take the {word} with you.', 'Hãy mang theo {meaning}.'],
  ['Put the {word} on the table.', 'Hãy đặt {meaning} lên bàn.'],
  ['The {word} is very useful.', '{meaning} rất hữu ích.'],
  ['I am looking for the {word}.', 'Tôi đang tìm {meaning}.'],
];

function makeChoices(correct, distractors, seed) {
  const choices = [correct, ...distractors.filter(choice => choice !== correct)].slice(0, 3);
  while (choices.length < 3) choices.push(`Đáp án ${choices.length + 1}`);
  const rotation = seed % choices.length;
  const rotated = choices.slice(rotation).concat(choices.slice(0, rotation));
  return { choices: rotated, answer: rotated.indexOf(correct) };
}

const SOCIAL_FACT_FORMATS = [
  'Ôn tập {subject}: {prompt}',
  'Câu hỏi trắc nghiệm {subject}: {prompt}',
  'Kiểm tra kiến thức {subject}: {prompt}',
  'Bài luyện {subject}: {prompt}',
  'Thử sức với {subject}: {prompt}',
  'Hãy chọn đáp án đúng trong phần {subject}: {prompt}',
  'Đề ôn {subject} — {prompt}',
  'Câu hỏi củng cố {subject}: {prompt}',
  'Bài tập kiến thức {subject}: {prompt}',
  'Em hãy trả lời câu hỏi {subject}: {prompt}',
  'Nội dung {subject} cần nhớ: {prompt}',
  'Luyện thi {subject}: {prompt}',
  'Câu hỏi kiến thức phổ thông ({subject}): {prompt}',
  'Hãy vận dụng kiến thức {subject}: {prompt}',
  'Chọn phương án phù hợp về {subject}: {prompt}',
  'Bài kiểm tra nhanh {subject}: {prompt}',
  'Cùng ôn lại {subject}: {prompt}',
  'Thử thách kiến thức {subject}: {prompt}',
  'Câu hỏi tổng hợp {subject}: {prompt}',
  'Góc tìm hiểu {subject}: {prompt}',
];

const CIVICS_ECONOMICS_FACTS = [
  ['Văn bản nào có hiệu lực pháp lý cao nhất trong hệ thống pháp luật Việt Nam?', 'Hiến pháp', 'Luật thông thường', 'Nghị định'],
  ['Cơ quan nào là cơ quan quyền lực nhà nước cao nhất ở Việt Nam?', 'Quốc hội', 'Chính phủ', 'Tòa án nhân dân tối cao'],
  ['Cơ quan nào thực hiện quyền hành pháp và là cơ quan hành chính nhà nước cao nhất?', 'Chính phủ', 'Quốc hội', 'Viện kiểm sát nhân dân tối cao'],
  ['Chủ tịch nước là người đứng đầu cơ quan nào?', 'Nhà nước', 'Chính phủ', 'Quốc hội'],
  ['Cơ quan nào thực hiện quyền tư pháp?', 'Tòa án nhân dân', 'Ủy ban nhân dân', 'Quốc hội'],
  ['Viện kiểm sát nhân dân thực hiện chức năng nào?', 'Thực hành quyền công tố và kiểm sát hoạt động tư pháp', 'Ban hành luật', 'Điều hành ngân sách địa phương'],
  ['Công dân Việt Nam từ đủ bao nhiêu tuổi có quyền bầu cử?', '18 tuổi', '16 tuổi', '21 tuổi'],
  ['Công dân Việt Nam từ đủ bao nhiêu tuổi có thể ứng cử đại biểu Quốc hội theo quy định?', '21 tuổi', '18 tuổi', '25 tuổi'],
  ['Nộp thuế theo quy định của pháp luật là gì?', 'Nghĩa vụ của công dân', 'Quyền miễn trừ chung', 'Hoạt động tự nguyện'],
  ['Dừng xe khi đèn giao thông chuyển đỏ thể hiện điều gì?', 'Chấp hành pháp luật', 'Thực hiện quyền khiếu nại', 'Quyền tự do kinh doanh'],
  ['Bình đẳng trước pháp luật có nghĩa là gì?', 'Mọi người đều chịu sự điều chỉnh của pháp luật', 'Chỉ người lao động phải tuân thủ pháp luật', 'Mỗi cá nhân tự chọn luật áp dụng'],
  ['Quyền học tập của công dân thuộc nhóm quyền nào?', 'Quyền văn hóa, giáo dục', 'Quyền sở hữu công nghiệp', 'Quyền bầu cử'],
  ['Công dân có quyền lựa chọn nghề nghiệp và việc làm phù hợp theo quy định. Đây là quyền gì?', 'Quyền lao động', 'Quyền bất khả xâm phạm về thân thể', 'Quyền khiếu nại'],
  ['Thông tin về đời sống riêng tư và bí mật cá nhân được pháp luật bảo vệ theo quyền nào?', 'Quyền về đời sống riêng tư', 'Quyền tự do đi lại không giới hạn', 'Quyền quản lý ngân sách'],
  ['Việc bày tỏ ý kiến cần được thực hiện như thế nào?', 'Trong khuôn khổ pháp luật và tôn trọng quyền của người khác', 'Không cần quan tâm đến pháp luật', 'Bằng cách xâm phạm bí mật của người khác'],
  ['Quyền sở hữu hợp pháp của cá nhân được pháp luật bảo vệ như thế nào?', 'Được Nhà nước công nhận và bảo hộ', 'Chỉ được bảo hộ khi tài sản là bất động sản', 'Không được chuyển nhượng trong mọi trường hợp'],
  ['Công dân muốn đề nghị xem xét lại một quyết định hành chính ảnh hưởng đến quyền lợi của mình có thể thực hiện quyền nào?', 'Khiếu nại', 'Ứng cử', 'Tự ý đình chỉ quyết định'],
  ['Công dân phát hiện hành vi vi phạm pháp luật và báo cho cơ quan có thẩm quyền đang thực hiện quyền gì?', 'Tố giác hoặc tố cáo theo quy định', 'Bầu cử', 'Miễn trừ trách nhiệm'],
  ['Thực hiện nghĩa vụ quân sự theo luật là trách nhiệm gì?', 'Bảo vệ Tổ quốc', 'Quyền sở hữu tài sản', 'Quyền tự do tín ngưỡng'],
  ['Bảo vệ môi trường sống là trách nhiệm của ai?', 'Mọi tổ chức và cá nhân', 'Chỉ cơ quan môi trường', 'Chỉ người sống ở nông thôn'],
  ['Trẻ em có quyền được bảo vệ, chăm sóc và giáo dục. Đây là nhóm quyền nào?', 'Quyền trẻ em', 'Quyền sở hữu doanh nghiệp', 'Quyền miễn thực hiện nghĩa vụ'],
  ['Tài sản do Nhà nước đầu tư và quản lý phục vụ cộng đồng thường được gọi là gì?', 'Tài sản công', 'Tài sản thừa kế', 'Tài sản tiêu dùng cá nhân'],
  ['Một hợp đồng lao động thường xác định nội dung nào?', 'Quyền và nghĩa vụ của người lao động, người sử dụng lao động', 'Kết quả bầu cử', 'Ranh giới địa giới hành chính'],
  ['Bảo hiểm xã hội chủ yếu góp phần bảo đảm điều gì?', 'Thu nhập và an sinh cho người tham gia khi đủ điều kiện', 'Quyền sở hữu đất đai tư nhân', 'Giá hàng hóa luôn cố định'],
  ['Bảo hiểm y tế hỗ trợ người tham gia trong lĩnh vực nào?', 'Khám chữa bệnh', 'Bầu cử đại biểu', 'Xuất nhập khẩu'],
  ['Người tiêu dùng có quyền cơ bản nào?', 'Được cung cấp thông tin chính xác về hàng hóa, dịch vụ', 'Được miễn mọi khoản thanh toán', 'Được tự đặt giá cho mọi cửa hàng'],
  ['Phát triển bền vững cần hài hòa những phương diện nào?', 'Kinh tế, xã hội và môi trường', 'Chỉ sản lượng công nghiệp', 'Chỉ tăng trưởng dân số'],
  ['Một nền kinh tế có lạm phát thường trải qua hiện tượng nào?', 'Mức giá chung tăng liên tục theo thời gian', 'Mọi mức giá đều giảm về 0', 'Sản lượng luôn bằng dân số'],
  ['GDP của một quốc gia phản ánh điều gì?', 'Giá trị hàng hóa và dịch vụ cuối cùng được sản xuất trong lãnh thổ trong một thời kỳ', 'Tổng tài sản của mọi công dân ở nước ngoài', 'Tổng số tiền mặt đang lưu thông'],
  ['GDP bình quân đầu người được tính gần đúng bằng cách nào?', 'GDP chia cho dân số', 'Dân số chia cho GDP', 'GDP nhân với diện tích'],
  ['Theo quy luật cung cầu, khi cầu tăng mà cung không đổi, giá thường có xu hướng nào?', 'Tăng', 'Giảm về 0', 'Không thể thay đổi'],
  ['Chi phí cơ hội là gì?', 'Giá trị của phương án tốt nhất bị từ bỏ khi lựa chọn', 'Tổng số tiền thuế đã nộp', 'Khoản vay không phải hoàn trả'],
  ['Ngân sách nhà nước bị thâm hụt khi nào?', 'Chi lớn hơn thu', 'Thu lớn hơn chi', 'Thu bằng 0 và chi bằng 0'],
  ['Ngân sách nhà nước có thặng dư khi nào?', 'Thu lớn hơn chi', 'Chi lớn hơn thu', 'Xuất khẩu bằng nhập khẩu'],
  ['Thuế thu nhập cá nhân thường được xếp vào loại thuế nào?', 'Thuế trực thu', 'Thuế gián thu', 'Phí xuất khẩu'],
  ['Thuế giá trị gia tăng (VAT) thường được xếp vào loại nào?', 'Thuế gián thu', 'Thuế trực thu đánh trên thu nhập cá nhân', 'Khoản trợ cấp'],
  ['Xuất khẩu là hoạt động nào?', 'Bán hàng hóa, dịch vụ ra nước ngoài', 'Mua hàng hóa từ nước ngoài', 'Cho vay giữa các cá nhân trong nước'],
  ['Nhập khẩu là hoạt động nào?', 'Mua hàng hóa, dịch vụ từ nước ngoài', 'Bán hàng hóa ra nước ngoài', 'Sản xuất hàng hóa trong nước'],
  ['Cán cân thương mại hàng hóa thường được tính bằng gì?', 'Giá trị xuất khẩu trừ giá trị nhập khẩu', 'Dân số trừ diện tích', 'Thuế cộng với tiền lương'],
  ['Năng suất lao động được hiểu là gì?', 'Sản lượng tạo ra trên một đơn vị lao động hoặc thời gian', 'Tổng số người thất nghiệp', 'Mức thuế của một sản phẩm'],
  ['Thất nghiệp là tình trạng nào?', 'Người trong độ tuổi lao động muốn làm việc nhưng chưa có việc làm', 'Mọi người đang đi học', 'Người đã nghỉ hưu và không tìm việc'],
  ['Lãi suất là khoản nào?', 'Tỷ lệ chi phí hoặc thu nhập gắn với việc sử dụng vốn vay, tiền gửi', 'Khoản tiền phạt giao thông', 'Giá trị của hàng xuất khẩu'],
  ['Cạnh tranh lành mạnh trong kinh doanh cần dựa trên điều gì?', 'Tuân thủ pháp luật và tôn trọng quyền lợi hợp pháp', 'Gian lận thông tin để loại bỏ đối thủ', 'Ngăn cản người tiêu dùng lựa chọn'],
  ['Hàng hóa công cộng thường có đặc điểm nào?', 'Nhiều người có thể cùng hưởng lợi và khó loại trừ người sử dụng', 'Chỉ một cá nhân được phép sử dụng', 'Luôn được bán độc quyền cho nước ngoài'],
  ['Gửi tiết kiệm tại ngân hàng thường nhằm mục đích nào?', 'Lưu giữ tiền và có thể nhận lãi theo thỏa thuận', 'Xóa bỏ mọi rủi ro tài chính', 'Được miễn mọi nghĩa vụ pháp luật'],
  ['Doanh thu của một cơ sở kinh doanh được tính chủ yếu từ đâu?', 'Tiền thu được từ việc bán hàng hóa, dịch vụ', 'Giá trị tài sản bị mất', 'Số tiền vay chưa giải ngân'],
  ['Lợi nhuận được xác định gần đúng bằng gì?', 'Doanh thu trừ chi phí', 'Chi phí trừ dân số', 'Thuế cộng với lượng hàng tồn'],
  ['Thị trường lao động là nơi diễn ra hoạt động nào?', 'Kết nối cung và cầu lao động', 'Trao đổi riêng hàng hóa nông sản', 'Quản lý các tuyến đường giao thông'],
  ['Khi giá cả tăng, sức mua của cùng một khoản tiền thường thay đổi ra sao?', 'Giảm', 'Tăng vô hạn', 'Không liên quan đến giá cả'],
  ['Vai trò phổ biến của ngân hàng trung ương là gì?', 'Điều hành chính sách tiền tệ và phát hành tiền theo luật', 'Trực tiếp tổ chức mọi cuộc bầu cử', 'Quản lý từng hợp đồng lao động cá nhân'],
].map(([prompt, answer, ...distractors]) => ({ prompt, answer, distractors }));

function formatSocialQuestion(formatIndex, subject, prompt) {
  return SOCIAL_FACT_FORMATS[formatIndex]
    .replace('{subject}', subject)
    .replace('{prompt}', prompt);
}

function createFactQuestions(facts, subject, formatCount) {
  return SOCIAL_FACT_FORMATS.slice(0, formatCount).flatMap((_, formatIndex) => facts.map((fact, factIndex) => ({
    prompt: formatSocialQuestion(formatIndex, subject, fact.prompt),
    ...makeChoices(fact.answer, fact.distractors, formatIndex * facts.length + factIndex),
  })));
}

function createHistoricalQuestions() {
  const facts = HISTORY_QUESTIONS.map(question => ({
    prompt: question.prompt,
    answer: question.choices[question.correctIndex],
    distractors: question.choices.filter((_, index) => index !== question.correctIndex),
  }));
  return createFactQuestions(facts, 'Lịch sử Việt Nam', 19).slice(0, QUESTIONS_PER_SOCIAL_TOPIC);
}

function formatClock(totalMinutes) {
  const minutesInDay = 24 * 60;
  const normalized = ((totalMinutes % minutesInDay) + minutesInDay) % minutesInDay;
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function createMapScaleQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const scale = 1 + Math.floor(index / 10);
    const mapDistance = 1 + index % 10;
    const distance = scale * mapDistance;
    return {
      prompt: `Bản đồ có tỉ lệ 1:${scale * 100000}; khoảng cách giữa hai điểm là ${mapDistance} cm. Khoảng cách thực tế là bao nhiêu km?`,
      ...makeChoices(distance, [distance + 1, Math.max(0, distance - 1)], index),
    };
  });
}

function createPopulationQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const area = 50 + index % 50;
    const density = 1 + Math.floor(index / 50);
    const population = area * density;
    return {
      prompt: `Một địa phương có diện tích ${area} km² và dân số ${population} nghìn người. Mật độ dân số là bao nhiêu nghìn người/km²?`,
      ...makeChoices(density, [density + 1, Math.max(0, density - 1)], index),
    };
  });
}

function createTimeZoneQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const utcHour = index % 24;
    const utcMinute = Math.floor(index / 504) * 30;
    const offset = -12 + Math.floor(index / 24) % 21;
    const localMinutes = utcHour * 60 + utcMinute + offset * 60;
    const offsetLabel = `UTC${offset >= 0 ? '+' : ''}${offset}`;
    return {
      prompt: `Khi giờ UTC là ${formatClock(utcHour * 60 + utcMinute)}, địa điểm ở múi giờ ${offsetLabel} có giờ địa phương nào? Bỏ qua ngày đổi.`,
      ...makeChoices(formatClock(localMinutes), [formatClock(localMinutes + 60), formatClock(localMinutes - 60)], index),
    };
  });
}

function createClimateQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const monthOne = 20 + index % 20;
    const monthTwo = 40 + Math.floor(index / 20) % 10;
    const monthThree = 60 + Math.floor(index / 200);
    const monthFour = 80;
    const total = monthOne + monthTwo + monthThree + monthFour;
    return {
      prompt: `Lượng mưa bốn tháng liên tiếp lần lượt là ${monthOne}, ${monthTwo}, ${monthThree} và ${monthFour} mm. Tổng lượng mưa là bao nhiêu mm?`,
      ...makeChoices(total, [total + 10, total - 10], index),
    };
  });
}

function createEconomicGrowthQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const gdp = (10 + index % 100) * 100;
    const growthRate = 1 + Math.floor(index / 100);
    const nextGdp = gdp * (100 + growthRate) / 100;
    return {
      prompt: `GDP của một tỉnh là ${gdp} tỷ đồng và tăng ${growthRate}% sau một năm. GDP năm sau là bao nhiêu tỷ đồng?`,
      ...makeChoices(nextGdp, [nextGdp + 10, nextGdp - 10], index),
    };
  });
}

function createInflationQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const originalPrice = (10 + index % 100) * 1000;
    const inflationRate = 1 + Math.floor(index / 100);
    const newPrice = originalPrice * (100 + inflationRate) / 100;
    return {
      prompt: `Một giỏ hàng giá ${originalPrice.toLocaleString('vi-VN')} đồng tăng giá ${inflationRate}%. Giá mới là bao nhiêu đồng?`,
      ...makeChoices(newPrice, [newPrice + 1000, newPrice - 1000], index),
    };
  });
}

function createTradeBalanceQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const exports = 100 + index % 100 * 10;
    const imports = 50 + Math.floor(index / 100) * 10;
    const balance = exports - imports;
    return {
      prompt: `Một nền kinh tế xuất khẩu ${exports} tỷ đồng và nhập khẩu ${imports} tỷ đồng. Cán cân thương mại (xuất khẩu − nhập khẩu) là bao nhiêu tỷ đồng?`,
      ...makeChoices(balance, [balance + 10, balance - 10], index),
    };
  });
}

function createHouseholdBudgetQuestions() {
  return Array.from({ length: QUESTIONS_PER_SOCIAL_TOPIC }, (_, index) => {
    const income = 20 + index % 50;
    const expenses = 15 + Math.floor(index / 50) * 2;
    const balance = income - expenses;
    return {
      prompt: `Một hộ gia đình có thu nhập tháng ${income} triệu đồng và chi tiêu ${expenses} triệu đồng. Số dư thu chi là bao nhiêu triệu đồng?`,
      ...makeChoices(balance, [balance + 2, balance - 2], index),
    };
  });
}

function createSocialScienceQuestions() {
  const civicsQuestions = createFactQuestions(CIVICS_ECONOMICS_FACTS, 'Giáo dục kinh tế và pháp luật', SOCIAL_FACT_FORMATS.length);
  const questions = [
    ...createHistoricalQuestions(),
    ...civicsQuestions,
    ...createMapScaleQuestions(),
    ...createPopulationQuestions(),
    ...createTimeZoneQuestions(),
    ...createClimateQuestions(),
    ...createEconomicGrowthQuestions(),
    ...createInflationQuestions(),
    ...createTradeBalanceQuestions(),
    ...createHouseholdBudgetQuestions(),
  ];
  if (questions.length !== QUESTION_BANK_SIZE) {
    throw new Error(`Social science question bank must contain ${QUESTION_BANK_SIZE} questions; got ${questions.length}.`);
  }
  return questions;
}

function createFlashQuestions() {
  return FLASH_PROMPTS.flatMap((template, templateIndex) => VOCABULARY.map(([word, meaning], wordIndex) => {
    const distractors = [
      VOCABULARY[(wordIndex + 17 + templateIndex) % VOCABULARY.length][1],
      VOCABULARY[(wordIndex + 43 + templateIndex * 3) % VOCABULARY.length][1],
    ];
    const choices = makeChoices(meaning, distractors, wordIndex + templateIndex);
    return {
      prompt: template.replaceAll('{word}', word),
      ...choices,
      illustrations: choices.choices.map(flashIllustrationFor),
    };
  }));
}

function createAudioQuestions() {
  return AUDIO_PROMPTS.flatMap(([speechTemplate, meaningTemplate], templateIndex) => VOCABULARY.map(([word, meaning], wordIndex) => {
    const article = /^uni/i.test(word) ? 'a' : /^[aeiou]/i.test(word) ? 'an' : 'a';
    const speech = speechTemplate.replaceAll('{word}', word).replaceAll('{article}', article);
    const translation = meaningTemplate.replaceAll('{meaning}', meaning);
    const distractors = [
      meaningTemplate.replaceAll('{meaning}', VOCABULARY[(wordIndex + 23 + templateIndex) % VOCABULARY.length][1]),
      meaningTemplate.replaceAll('{meaning}', VOCABULARY[(wordIndex + 51 + templateIndex * 2) % VOCABULARY.length][1]),
    ];
    return {
      prompt: 'Nghe câu tiếng Anh rồi chọn nghĩa phù hợp.',
      speech,
      ...makeChoices(translation, distractors, wordIndex + templateIndex),
    };
  }));
}

const ACTIVITIES = {
  lesson: {
    title: 'Khoa học xã hội THPT',
    description: 'Tổng hợp Lịch sử, Địa lý, Giáo dục kinh tế và pháp luật; mỗi ngày làm 10 câu ngẫu nhiên từ ngân hàng 10.000 câu.',
    reward: '⭐ +30 sao · ✨ +20 EXP',
    questions: createSocialScienceQuestions(),
  },
  flash: {
    title: 'Học flashcard',
    description: 'Ôn 10 thẻ từ ngẫu nhiên mỗi ngày trong ngân hàng 10.000 câu.',
    reward: '🪙 +50 xu · ✨ +10 EXP',
    questions: createFlashQuestions(),
  },
  audio: {
    title: 'Nghe và chọn',
    description: 'Nghe 10 câu ngẫu nhiên mỗi ngày trong ngân hàng 10.000 câu.',
    reward: '🪙 +50 xu · ✨ +10 EXP',
    questions: createAudioQuestions(),
  },
};

const DAILY_DEFAULTS = () => ({
  lesson: false,
  flash: false,
  audio: false,
  cared: false,
  pets: { chin: false, back: false, belly: false },
  picks: {},
});

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function boundedNumber(value, fallback, min, max = Number.MAX_SAFE_INTEGER) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function initialState() {
  return {
    catName: 'Miu',
    coatId: COATS[Math.floor(Math.random() * COATS.length)].id,
    coins: 150,
    vault: 0,
    stars: 0,
    exp: 0,
    fullness: 72,
    happiness: 75,
    ageDays: 1,
    lastDay: todayKey(),
    daily: DAILY_DEFAULTS(),
    inventory: { kibble: 2 },
    owned: ['bed'],
    equipped: [],
  };
}

function storageKeyFor(profile) {
  const identity = [
    profile?.role || 'student',
    profile?.name || 'Khách',
    profile?.className || '',
    profile?.year || '',
    profile?.subject || '',
  ].map(value => String(value).trim().toLocaleLowerCase()).join('|');
  return `${STORAGE_PREFIX}${encodeURIComponent(identity)}`;
}

export function readCatCompanionState(profile) {
  const storageKey = storageKeyFor(profile);
  let saved = null;
  try {
    const serialized = localStorage.getItem(storageKey) || localStorage.getItem(LEGACY_STORAGE_KEY);
    saved = JSON.parse(serialized || 'null');
  } catch {
    saved = null;
  }
  const exp = boundedNumber(saved?.exp, 0, 0);
  return {
    name: typeof saved?.catName === 'string' && saved.catName.trim() ? saved.catName.trim().slice(0, 24) : 'Miu',
    coatId: COATS.some(coat => coat.id === saved?.coatId) ? saved.coatId : 'silver',
    level: Math.floor(exp / 100) + 1,
  };
}

function loadState(storageKey) {
  const defaults = initialState();
  let serialized = localStorage.getItem(storageKey);
  if (serialized == null) {
    serialized = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (serialized != null) {
      localStorage.setItem(storageKey, serialized);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  }
  const saved = JSON.parse(serialized || 'null');
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    localStorage.setItem(storageKey, JSON.stringify(defaults));
    return defaults;
  }
  const daily = saved.daily && typeof saved.daily === 'object' ? saved.daily : {};
  const pets = daily.pets && typeof daily.pets === 'object' ? daily.pets : {};
  const savedPicks = daily.picks && typeof daily.picks === 'object' ? daily.picks : {};
  const picks = Object.fromEntries(Object.keys(ACTIVITIES).map(kind => {
    const stored = Array.isArray(savedPicks[kind]) ? [...new Set(savedPicks[kind].filter(index =>
      Number.isInteger(index) && index >= 0 && index < ACTIVITIES[kind].questions.length,
    ))] : [];
    return [kind, stored.length === DAILY_QUESTION_COUNT ? stored : []];
  }));
  const inventory = saved.inventory && typeof saved.inventory === 'object' ? saved.inventory : {};
  const state = {
    ...defaults,
    catName: typeof saved.catName === 'string' && saved.catName.trim() ? saved.catName.trim().slice(0, 24) : defaults.catName,
    coatId: COATS.some(coat => coat.id === saved.coatId) ? saved.coatId : defaults.coatId,
    coins: boundedNumber(saved.coins, defaults.coins, 0),
    vault: boundedNumber(saved.vault, defaults.vault, 0),
    stars: boundedNumber(saved.stars, defaults.stars, 0),
    exp: boundedNumber(saved.exp, defaults.exp, 0),
    fullness: boundedNumber(saved.fullness, defaults.fullness, 0, 100),
    happiness: boundedNumber(saved.happiness, defaults.happiness, 0, 100),
    ageDays: boundedNumber(saved.ageDays, defaults.ageDays, 1),
    lastDay: typeof saved.lastDay === 'string' ? saved.lastDay : defaults.lastDay,
    daily: {
      ...DAILY_DEFAULTS(),
      lesson: daily.lesson === true,
      flash: daily.flash === true,
      audio: daily.audio === true,
      cared: daily.cared === true,
      pets: {
        chin: pets.chin === true,
        back: pets.back === true,
        belly: pets.belly === true,
      },
      picks,
    },
    inventory: Object.fromEntries(CATALOG.filter(item => item.type === 'food').map(item => [
      item.id, boundedNumber(inventory[item.id], 0, 0),
    ])),
    owned: Array.isArray(saved.owned) ? saved.owned.filter(id => CATALOG.some(item => item.id === id && item.type !== 'food')) : defaults.owned,
    equipped: Array.isArray(saved.equipped) ? saved.equipped.filter(id => CATALOG.some(item => item.id === id && item.type !== 'food')) : [],
  };
  localStorage.setItem(storageKey, JSON.stringify(state));
  return state;
}

export function mountCatGame({ button, getProfile, onOpen, onClose }) {
  const root = document.getElementById('catGame');
  const content = document.getElementById('catGameContent');
  let activeStorageKey = storageKeyFor(getProfile?.());
  let state = loadState(activeStorageKey);
  let activeTab = 'care';
  let shopFilter = 'food';
  let activity = null;
  let notice = '';

  function save() {
    localStorage.setItem(activeStorageKey, JSON.stringify(state));
  }

  function loadCurrentProfile() {
    const storageKey = storageKeyFor(getProfile?.());
    if (storageKey === activeStorageKey) return;
    activeStorageKey = storageKey;
    state = loadState(activeStorageKey);
    activity = null;
    notice = '';
  }

  function advanceDay() {
    const today = todayKey();
    if (state.lastDay === today || today < state.lastDay) return;
    if (state.daily.lesson || state.daily.cared) state.ageDays += 1;
    state.fullness = Math.max(0, state.fullness - 12);
    state.happiness = Math.max(0, state.happiness - 5);
    state.daily = DAILY_DEFAULTS();
    state.lastDay = today;
    save();
  }

  function itemById(id) {
    return CATALOG.find(item => item.id === id);
  }

  function itemSlot(item) {
    return item?.slot || item?.type;
  }

  function addExp(amount) {
    state.exp += amount;
  }

  function renderHeader() {
    const level = Math.floor(state.exp / 100) + 1;
    const expInLevel = state.exp % 100;
    const ageStage = state.ageDays < 7 ? 'Mèo con' : state.ageDays < 30 ? 'Mèo nhỏ' : 'Mèo trưởng thành';
    document.getElementById('catStars').textContent = state.stars.toLocaleString('vi-VN');
    document.getElementById('catCoins').textContent = state.coins.toLocaleString('vi-VN');
    document.getElementById('catAge').textContent = `Mèo Anh lông ngắn · ${ageStage} · Ngày ${state.ageDays}`;
    document.getElementById('catLevel').textContent = `Cấp ${level}`;
    document.getElementById('catExp').textContent = `${expInLevel} / 100 EXP`;
    document.getElementById('catExpBar').style.width = `${expInLevel}%`;
    document.getElementById('catFullnessText').textContent = `${state.fullness}%`;
    document.getElementById('catHappinessText').textContent = `${state.happiness}%`;
    document.getElementById('catFullnessBar').style.width = `${state.fullness}%`;
    document.getElementById('catHappinessBar').style.width = `${state.happiness}%`;
    document.querySelector('.cat-game-avatar').innerHTML = catArtwork(state.coatId, 'cat-svg-avatar', true, state.equipped);
    document.getElementById('catName').value = state.catName;
    document.getElementById('catGame').dataset.level = String(level);
  }

  function renderPetPreview() {
    const catName = escapeHtml(state.catName);
    return `<div class="cat-scene">
      <div class="cat-room-decor">${state.equipped.map(itemById).filter(item => item && item.type === 'decor').map(item => `<span title="${item.name}">${item.emoji}</span>`).join('')}</div>
      <div class="cat-big-pet" role="img" aria-label="${catName} đang vui vẻ">${catArtwork(state.coatId, 'cat-svg-stage', false, state.equipped)}</div>
      <p>${state.happiness >= 80 ? `${catName} đang rất vui khi ở bên bạn!` : `${catName} mong được bạn chăm sóc mỗi ngày.`}</p>
      <div class="cat-worn">${state.equipped.map(itemById).filter(item => item && item.type === 'wear').map(item => `${item.emoji} ${item.name}`).join(' · ') || `${catName} chưa mặc phụ kiện`}</div>
    </div>`;
  }

  function renderCare() {
    const catName = escapeHtml(state.catName);
    const foods = CATALOG.filter(item => item.type === 'food' && (state.inventory[item.id] || 0) > 0);
    const foodMarkup = foods.length
      ? foods.map(item => `<button class="cat-food-card" type="button" data-action="feed" data-id="${item.id}"><span>${item.emoji}</span><b>${item.name}</b><small>+${item.fullness}% no · Còn ${state.inventory[item.id]}</small></button>`).join('')
      : `<p class="cat-empty">Kho thức ăn của ${catName} đang trống. Ghé cửa hàng mua đồ ăn nhé.</p>`;
    const petActions = [
      ['chin', 'Vuốt cằm', '😽', '+5 hạnh phúc'],
      ['back', 'Vuốt lưng', '🐾', '+5 hạnh phúc'],
      ['belly', 'Nựng bụng', '💗', '+5 hạnh phúc'],
    ];
    const petsReady = state.fullness >= 25;
    const petMarkup = petActions.map(([id, label, emoji, reward]) => {
      const done = state.daily.pets[id];
      return `<button class="cat-action-card" type="button" data-action="pet" data-id="${id}" ${done || !petsReady ? 'disabled' : ''}><span>${emoji}</span><b>${done ? 'Đã ' : ''}${label}</b><small>${done ? 'Đã chăm hôm nay' : petsReady ? reward : `Cho ${catName} ăn no trước nhé`}</small></button>`;
    }).join('');
    return `<section class="cat-care-layout">
      ${renderPetPreview()}
      <section class="cat-care-options"><h3>Cho ${catName} ăn</h3><div class="cat-item-grid">${foodMarkup}</div>
        <h3>Thể hiện tình cảm <small>${petsReady ? 'Mỗi kiểu chăm một lần/ngày' : 'Độ no cần từ 25% trở lên'}</small></h3><div class="cat-item-grid">${petMarkup}</div>
      </section>
    </section>`;
  }

  function renderStudy() {
    const catName = escapeHtml(state.catName);
    const activities = ['lesson', 'flash', 'audio'];
    const cards = activities.map(key => {
      const item = ACTIVITIES[key];
      const done = state.daily[key];
      const icon = key === 'lesson' ? '⭐' : key === 'flash' ? '🃏' : '🎧';
      return `<article class="cat-study-card"><span>${icon}</span><div><h3>${item.title}</h3><p>${item.description}</p><small>${item.reward}${done ? ' · Đã nhận hôm nay' : ''}</small></div><button type="button" data-action="start-activity" data-id="${key}" ${done ? 'disabled' : ''}>${done ? 'Hoàn thành' : 'Bắt đầu'}</button></article>`;
    }).join('');
    if (!activity) return `<section class="cat-study"><h3>Học một chút, ${catName} lớn một chút 🐾</h3><p class="cat-muted">Phần thưởng được giới hạn một lần mỗi hoạt động trong ngày.</p>${cards}</section>`;
    const item = ACTIVITIES[activity.kind];
    if (activity.index >= activity.questions.length) return `<section class="cat-activity-result"><div>🎉</div><h3>${item.title} hoàn thành!</h3><p>${item.reward} đã được cộng vào tài khoản của ${catName}.</p><button class="cat-primary-action" type="button" data-action="back-study">Quay lại hoạt động</button></section>`;
    const question = activity.questions[activity.index];
    const audioButton = activity.kind === 'audio'
      ? `<button class="cat-audio-button" type="button" data-action="speak">🔊 Nghe câu tiếng Anh</button>`
      : '';
    const choices = question.choices.map((choice, index) => {
      const illustration = activity.kind === 'flash'
        ? `<svg class="cat-choice-illustration" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect x="3" y="3" width="58" height="58" rx="18" fill="#f7f0ff"/><circle cx="50" cy="14" r="4" fill="#e2c5f5"/><text x="32" y="45" text-anchor="middle" font-size="34">${question.illustrations[index]}</text></svg>`
        : '';
      return `<button class="cat-choice${activity.kind === 'flash' ? ' cat-choice-flash' : ''}" type="button" data-action="answer" data-choice="${index}">${illustration}<span>${escapeHtml(choice)}</span></button>`;
    }).join('');
    return `<section class="cat-quiz"><div class="cat-quiz-top"><span>${item.title}</span><b>Câu ${activity.index + 1} / ${activity.questions.length}</b></div><div class="cat-quiz-progress"><i style="width:${((activity.index + 1) / activity.questions.length) * 100}%"></i></div><h3>${question.prompt}</h3>${audioButton}<div class="cat-choices">${choices}</div><p class="cat-quiz-feedback" aria-live="polite">${escapeHtml(notice)}</p><button class="cat-text-action" type="button" data-action="back-study">Thoát lượt học</button></section>`;
  }

  function renderShop() {
    const catName = escapeHtml(state.catName);
    const tabs = [['food', '🍚 Thức ăn'], ['wear', '👕 Quần áo'], ['decor', '🏡 Trang trí']];
    const filterMarkup = tabs.map(([key, title]) => `<button type="button" data-action="shop-filter" data-id="${key}" class="${shopFilter === key ? 'selected' : ''}">${title}</button>`).join('');
    const items = CATALOG.filter(item => item.type === shopFilter);
    const itemMarkup = items.map(item => {
      if (item.type === 'food') {
        const quantity = state.inventory[item.id] || 0;
        return `<article class="cat-shop-item"><span>${item.emoji}</span><b>${item.name}</b><small>+${item.fullness}% no · Có ${quantity}</small><div><button type="button" data-action="buy" data-id="${item.id}" ${state.coins < item.price ? 'disabled' : ''}>Mua · 🪙 ${item.price}</button>${quantity ? `<button type="button" class="cat-sell" data-action="sell" data-id="${item.id}">Bán 1 · +🪙 ${Math.floor(item.price / 2)}</button>` : ''}</div></article>`;
      }
      const owned = state.owned.includes(item.id);
      const equipped = state.equipped.includes(item.id);
      return `<article class="cat-shop-item"><span>${item.emoji}</span><b>${item.name}</b><small>${item.type === 'wear' ? 'Trang phục & phụ kiện' : 'Đồ trang trí phòng'}</small><div>${owned
        ? `<button type="button" data-action="equip" data-id="${item.id}">${equipped ? 'Đang dùng · Bỏ' : 'Trang bị'}</button><button type="button" class="cat-sell" data-action="sell" data-id="${item.id}" ${equipped ? 'disabled' : ''}>Bán · +🪙 ${Math.floor(item.price / 2)}</button>`
        : `<button type="button" data-action="buy" data-id="${item.id}" ${state.coins < item.price ? 'disabled' : ''}>Mua · 🪙 ${item.price}</button>`}
      </div></article>`;
    }).join('');
    const inventoryCount = Object.values(state.inventory).reduce((sum, value) => sum + value, 0);
    return `<section class="cat-shop-layout">${renderPetPreview()}<section class="cat-shop"><div class="cat-shop-heading"><div><h3>Cửa hàng của ${catName}</h3><p class="cat-muted">Đổi xu học tập lấy món đồ yêu thích.</p></div><b>🎒 ${inventoryCount} món ăn · ${state.owned.length} món đồ</b></div><div class="cat-shop-filters">${filterMarkup}</div><div class="cat-shop-grid">${itemMarkup}</div><p class="cat-shop-footnote">Bán lại vật phẩm nhận 50% giá mua. Món đang mặc/trang trí cần tháo ra trước khi bán.</p></section></section>`;
  }

  function renderWallet() {
    return `<section class="cat-wallet"><div class="cat-wallet-intro"><span>👛</span><div><h3>Ví xu nội bộ</h3><p>Chuyển xu giữa số dư khả dụng và ví cất giữ.</p></div></div><div class="cat-wallet-balances"><div><small>Khả dụng để mua sắm</small><b>🪙 ${state.coins.toLocaleString('vi-VN')}</b></div><div><small>Trong ví cất giữ</small><b>👛 ${state.vault.toLocaleString('vi-VN')}</b></div></div><label class="cat-wallet-input">Số xu muốn chuyển<input id="catWalletAmount" type="number" min="1" step="1" inputmode="numeric" placeholder="Nhập số xu"></label><div class="cat-wallet-actions"><button type="button" data-action="deposit">Nạp vào ví</button><button type="button" data-action="withdraw">Rút xu</button></div><p class="cat-wallet-message" aria-live="polite">${escapeHtml(notice) || 'Nạp/rút chỉ là chuyển số dư mô phỏng trong game, không có thanh toán hay quy đổi tiền thật.'}</p></section>`;
  }

  function render() {
    advanceDay();
    renderHeader();
    document.querySelectorAll('.cat-game-tabs [data-tab]').forEach(tab => {
      tab.setAttribute('aria-selected', String(tab.dataset.tab === activeTab));
    });
    const panels = { care: renderCare, study: renderStudy, shop: renderShop, wallet: renderWallet };
    content.innerHTML = `${notice && activeTab !== 'study' && activeTab !== 'wallet' ? `<p class="cat-game-feedback" role="status">${escapeHtml(notice)}</p>` : ''}${panels[activeTab]()}`;
  }

  function open() {
    loadCurrentProfile();
    advanceDay();
    render();
    root.hidden = false;
    onOpen?.();
    document.getElementById('catGameClose').focus();
  }

  function close() {
    if (root.hidden) return;
    root.hidden = true;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    activity = null;
    notice = '';
    onClose?.();
    button.focus();
  }

  function setNotice(message) {
    notice = message;
  }

  function beginActivity(kind) {
    if (!ACTIVITIES[kind] || state.daily[kind]) return;
    let questionIds = state.daily.picks[kind] || [];
    if (questionIds.length !== DAILY_QUESTION_COUNT) {
      questionIds = Array.from({ length: ACTIVITIES[kind].questions.length }, (_, index) => index);
      for (let index = questionIds.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [questionIds[index], questionIds[swapIndex]] = [questionIds[swapIndex], questionIds[index]];
      }
      questionIds = questionIds.slice(0, DAILY_QUESTION_COUNT);
      state.daily.picks[kind] = questionIds;
      save();
    }
    activity = {
      kind,
      index: 0,
      questions: questionIds.map(questionId => ACTIVITIES[kind].questions[questionId]),
    };
    notice = '';
    render();
  }

  function completeActivity() {
    const { kind } = activity;
    if (state.daily[kind]) return;
    state.daily[kind] = true;
    if (kind === 'lesson') {
      state.stars += 30;
      addExp(20);
    } else {
      state.coins += 50;
      addExp(10);
    }
    activity.index = activity.questions.length;
    notice = '';
    save();
    render();
  }

  function transfer(amount, direction) {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setNotice('Hãy nhập số xu nguyên lớn hơn 0.');
      return;
    }
    if (direction === 'deposit') {
      if (amount > state.coins) {
        setNotice('Số xu khả dụng không đủ để nạp vào ví.');
        return;
      }
      state.coins -= amount;
      state.vault += amount;
      setNotice(`Đã chuyển ${amount.toLocaleString('vi-VN')} xu vào ví.`);
    } else {
      if (amount > state.vault) {
        setNotice('Số dư trong ví không đủ để rút.');
        return;
      }
      state.vault -= amount;
      state.coins += amount;
      setNotice(`Đã rút ${amount.toLocaleString('vi-VN')} xu về số dư khả dụng.`);
    }
    save();
    render();
  }

  button.addEventListener('click', open);
  document.getElementById('catName').addEventListener('change', event => {
    const name = event.target.value.trim().slice(0, 24);
    state.catName = name || 'Miu';
    save();
    renderHeader();
  });
  document.getElementById('catGameClose').addEventListener('click', close);
  root.addEventListener('click', event => {
    if (event.target === root) close();
  });
  root.querySelector('.cat-game-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[data-tab]');
    if (!tab) return;
    activeTab = tab.dataset.tab;
    activity = null;
    notice = '';
    render();
  });
  content.addEventListener('click', event => {
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton || actionButton.disabled) return;
    const { action, id } = actionButton.dataset;
    if (action === 'start-activity') beginActivity(id);
    else if (action === 'back-study') { activity = null; notice = ''; render(); }
    else if (action === 'answer' && activity) {
      const question = activity.questions[activity.index];
      if (Number(actionButton.dataset.choice) === question.answer) {
        activity.index += 1;
        notice = '';
        if (activity.index === activity.questions.length) completeActivity();
        else render();
      } else {
        notice = 'Chưa đúng rồi, thử lại nhé!';
        render();
      }
    } else if (action === 'speak' && activity?.kind === 'audio') {
      if (!('speechSynthesis' in window)) {
        setNotice('Thiết bị chưa hỗ trợ phát giọng nói. Bạn có thể đọc câu tiếng Anh rồi chọn nghĩa.');
      } else {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(activity.questions[activity.index].speech);
        utterance.lang = 'en-US';
        window.speechSynthesis.speak(utterance);
        setNotice('Đang phát câu tiếng Anh…');
      }
      render();
    } else if (action === 'feed') {
      const item = itemById(id);
      if (!item || (state.inventory[id] || 0) < 1) return;
      state.inventory[id] -= 1;
      state.fullness = Math.min(100, state.fullness + item.fullness);
      state.happiness = Math.min(100, state.happiness + 3);
      state.daily.cared = true;
      setNotice(`${state.catName} ăn ${item.name} ngon lành! Độ no hiện tại ${state.fullness}%.`);
      save();
      render();
    } else if (action === 'pet') {
      if (state.fullness < 25 || state.daily.pets[id]) return;
      state.daily.pets[id] = true;
      state.daily.cared = true;
      state.happiness = Math.min(100, state.happiness + 5);
      addExp(3);
      const name = id === 'chin' ? 'vuốt cằm' : id === 'back' ? 'vuốt lưng' : 'nựng bụng';
      setNotice(`${state.catName} thích được ${name}! +5 hạnh phúc, +3 EXP.`);
      save();
      render();
    } else if (action === 'shop-filter') {
      shopFilter = id;
      notice = '';
      render();
    } else if (action === 'buy') {
      const item = itemById(id);
      if (!item || state.coins < item.price) return;
      state.coins -= item.price;
      if (item.type === 'food') state.inventory[id] = (state.inventory[id] || 0) + 1;
      else state.owned.push(id);
      setNotice(`Đã mua ${item.name} cho ${state.catName}.`);
      save();
      render();
    } else if (action === 'equip') {
      const item = itemById(id);
      if (!item || !state.owned.includes(id)) return;
      if (state.equipped.includes(id)) state.equipped = state.equipped.filter(equippedId => equippedId !== id);
      else {
        state.equipped = state.equipped.filter(equippedId => itemSlot(itemById(equippedId)) !== itemSlot(item));
        state.equipped.push(id);
      }
      setNotice(state.equipped.includes(id) ? `${state.catName} đang dùng ${item.name}.` : `Đã cất ${item.name}.`);
      save();
      render();
    } else if (action === 'sell') {
      const item = itemById(id);
      if (!item) return;
      if (item.type === 'food' && (state.inventory[id] || 0) > 0) state.inventory[id] -= 1;
      else if (item.type !== 'food' && state.owned.includes(id) && !state.equipped.includes(id)) {
        state.owned = state.owned.filter(ownedId => ownedId !== id);
      } else return;
      const salePrice = Math.floor(item.price / 2);
      state.coins += salePrice;
      setNotice(`Đã bán ${item.name}, nhận ${salePrice} xu.`);
      save();
      render();
    } else if (action === 'deposit' || action === 'withdraw') {
      const input = document.getElementById('catWalletAmount');
      transfer(Number(input.value), action);
    }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key === 'Tab') {
      const focusable = [...root.querySelectorAll('button:not(:disabled), input:not(:disabled)')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  render();
}

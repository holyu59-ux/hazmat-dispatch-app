// 職安署列管危險品（優先管理／常見高風險化學品）、消防署列管公共危險物品（第一～六類）
// 以及 ERG（緊急應變指南）隔離與下風疏散距離參考資料

export const OSHA_CHEMICALS = [
  { source: 'osha', controlNo: 'OSHA-01', seq: '1', name: '鹽酸（氯化氫溶液）', enName: 'Hydrochloric Acid', casNo: '7647-01-0', state: '液體', toxClass: '優先管理／腐蝕', category: '職安署列管', appearance: '無色至淡黃色發煙液體，具刺鼻酸味', conc: '≥10%', bulkQty: '-', instruments: [2, 4, 6], unNo: 'UN 1789', erg: '157' },
  { source: 'osha', controlNo: 'OSHA-02', seq: '1', name: '硫酸', enName: 'Sulfuric Acid', casNo: '7664-93-9', state: '液體', toxClass: '優先管理／強腐蝕', category: '職安署列管', appearance: '無色油狀液體，強吸濕與脫水性', conc: '≥1%', bulkQty: '-', instruments: [4, 6], unNo: 'UN 1830', erg: '137' },
  { source: 'osha', controlNo: 'OSHA-03', seq: '1', name: '硝酸', enName: 'Nitric Acid', casNo: '7697-37-2', state: '液體', toxClass: '優先管理／強氧化腐蝕', category: '職安署列管', appearance: '無色至黃紅色液體，釋放紅棕色 NOx 煙霧', conc: '≥1%', bulkQty: '-', instruments: [2, 4], unNo: 'UN 2031', erg: '157' },
  { source: 'osha', controlNo: 'OSHA-04', seq: '1', name: '氫氧化鈉（液鹼／片鹼）', enName: 'Sodium Hydroxide', casNo: '1310-73-2', state: '液體／固體', toxClass: '優先管理／強鹼腐蝕', category: '職安署列管', appearance: '無色液體或白色固體，遇水放熱', conc: '≥1%', bulkQty: '-', instruments: [6], unNo: 'UN 1824', erg: '154' },
  { source: 'osha', controlNo: 'OSHA-05', seq: '1', name: '氫氧化鉀', enName: 'Potassium Hydroxide', casNo: '1310-58-3', state: '液體／固體', toxClass: '優先管理／強鹼腐蝕', category: '職安署列管', appearance: '白色固體或無色溶液，具強腐蝕性', conc: '≥1%', bulkQty: '-', instruments: [6], unNo: 'UN 1814', erg: '154' },
  { source: 'osha', controlNo: 'OSHA-06', seq: '1', name: '甲苯', enName: 'Toluene', casNo: '108-88-3', state: '液體', toxClass: '優先管理／易燃有機溶劑', category: '職安署列管', appearance: '無色透明揮發性液體，芳香氣味', conc: '≥1%', bulkQty: '-', instruments: [1, 2, 3, 4, 5, 6], unNo: 'UN 1294', erg: '130' },
  { source: 'osha', controlNo: 'OSHA-07', seq: '1', name: '二甲苯（混合異構物）', enName: 'Xylene', casNo: '1330-20-7', state: '液體', toxClass: '優先管理／易燃有機溶劑', category: '職安署列管', appearance: '無色透明液體，具芳香氣味', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1307', erg: '130' },
  { source: 'osha', controlNo: 'OSHA-08', seq: '1', name: '丙酮', enName: 'Acetone', casNo: '67-64-1', state: '液體', toxClass: '優先管理／高度易燃', category: '職安署列管', appearance: '無色透明揮發液體，刺激性甜味', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1090', erg: '127' },
  { source: 'osha', controlNo: 'OSHA-09', seq: '1', name: '異丙醇 (IPA)', enName: 'Isopropyl Alcohol', casNo: '67-63-0', state: '液體', toxClass: '優先管理／易燃液體', category: '職安署列管', appearance: '無色揮發性液體，酒精味', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1219', erg: '129' },
  { source: 'osha', controlNo: 'OSHA-10', seq: '1', name: '甲醇', enName: 'Methanol', casNo: '67-56-1', state: '液體', toxClass: '優先管理／易燃中毒', category: '職安署列管', appearance: '無色揮發液體，具神經／視神經毒性', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1230', erg: '131' },
  { source: 'osha', controlNo: 'OSHA-11', seq: '1', name: '正己烷', enName: 'n-Hexane', casNo: '110-54-3', state: '液體', toxClass: '優先管理／易燃神經毒', category: '職安署列管', appearance: '無色揮發液體，蒸氣重於空氣', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 6], unNo: 'UN 1208', erg: '128' },
  { source: 'osha', controlNo: 'OSHA-12', seq: '1', name: '丁酮 (MEK)', enName: 'Methyl Ethyl Ketone', casNo: '78-93-3', state: '液體', toxClass: '優先管理／易燃溶劑', category: '職安署列管', appearance: '無色液體，丙酮味', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1193', erg: '127' },
  { source: 'osha', controlNo: 'OSHA-13', seq: '1', name: '乙酸乙酯', enName: 'Ethyl Acetate', casNo: '141-78-6', state: '液體', toxClass: '優先管理／易燃溶劑', category: '職安署列管', appearance: '無色液體，水果氣味', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1173', erg: '129' },
  { source: 'osha', controlNo: 'OSHA-14', seq: '1', name: 'N-甲基吡咯烷酮 (NMP)', enName: 'N-Methyl-2-pyrrolidone', casNo: '872-50-4', state: '液體', toxClass: '優先管理／生殖毒性', category: '職安署列管', appearance: '無色至微黃色低揮發液體，胺味', conc: '≥0.3%', bulkQty: '-', instruments: [3, 5, 6], unNo: '-', erg: '153' },
  { source: 'osha', controlNo: 'OSHA-15', seq: '1', name: '四甲基氫氧化銨 (TMAH)', enName: 'Tetramethylammonium Hydroxide', casNo: '75-59-2', state: '液體', toxClass: '優先管理／高急毒腐蝕', category: '職安署列管', appearance: '無色鹼性溶液，皮膚吸收致命風險', conc: '≥0.1%', bulkQty: '-', instruments: [6], unNo: 'UN 1835', erg: '153' },
  { source: 'osha', controlNo: 'OSHA-16', seq: '1', name: '氨水（氫氧化銨）', enName: 'Ammonium Hydroxide', casNo: '1336-21-6', state: '液體', toxClass: '優先管理／腐蝕揮發', category: '職安署列管', appearance: '無色液體，釋出強烈刺激氨氣', conc: '≥1%', bulkQty: '-', instruments: [2, 4], unNo: 'UN 2672', erg: '154' },
  { source: 'osha', controlNo: 'OSHA-17', seq: '1', name: '過氧化氫（雙氧水）', enName: 'Hydrogen Peroxide', casNo: '7722-84-1', state: '液體', toxClass: '優先管理／強氧化腐蝕', category: '職安署列管', appearance: '無色液體，受熱或遇不純物分解放氧', conc: '≥20%', bulkQty: '-', instruments: [4, 5], unNo: 'UN 2014', erg: '140' },
  { source: 'osha', controlNo: 'OSHA-18', seq: '1', name: '磷酸', enName: 'Phosphoric Acid', casNo: '7664-38-2', state: '液體', toxClass: '優先管理／腐蝕性', category: '職安署列管', appearance: '無色糖漿狀液體', conc: '≥10%', bulkQty: '-', instruments: [6], unNo: 'UN 1805', erg: '154' },
  { source: 'osha', controlNo: 'OSHA-19', seq: '1', name: '醋酸（冰醋酸）', enName: 'Acetic Acid', casNo: '64-19-7', state: '液體', toxClass: '優先管理／腐蝕可燃', category: '職安署列管', appearance: '無色液體，強烈醋酸刺鼻味', conc: '≥10%', bulkQty: '-', instruments: [2, 4, 5, 6], unNo: 'UN 2789', erg: '132' },
  { source: 'osha', controlNo: 'OSHA-20', seq: '1', name: '硫化氫', enName: 'Hydrogen Sulfide', casNo: '7783-06-4', state: '氣體', toxClass: '優先管理／劇毒易燃氣體', category: '職安署列管', appearance: '無色氣體，低濃度臭蛋味，高濃度嗅覺麻痺', conc: '-', bulkQty: '-', instruments: [2, 4], unNo: 'UN 1053', erg: '117' },
  { source: 'osha', controlNo: 'OSHA-21', seq: '1', name: '一氧化碳', enName: 'Carbon Monoxide', casNo: '630-08-0', state: '氣體', toxClass: '優先管理／窒息性易燃氣', category: '職安署列管', appearance: '無色無味氣體，高致死風險', conc: '-', bulkQty: '-', instruments: [2, 4], unNo: 'UN 1016', erg: '119' },
  { source: 'osha', controlNo: 'OSHA-22', seq: '1', name: '二氧化硫', enName: 'Sulfur Dioxide', casNo: '7446-09-5', state: '氣體', toxClass: '優先管理／劇毒腐蝕氣體', category: '職安署列管', appearance: '無色氣體，強烈刺鼻味，遇水成亞硫酸', conc: '-', bulkQty: '-', instruments: [2, 4], unNo: 'UN 1079', erg: '125' },
  { source: 'osha', controlNo: 'OSHA-23', seq: '1', name: '三氟化氮 (NF3)', enName: 'Nitrogen Trifluoride', casNo: '7783-54-2', state: '氣體', toxClass: '優先管理／強氧化特氣', category: '職安署列管', appearance: '無色氣體，微霉味，助燃且毒性高', conc: '-', bulkQty: '-', instruments: [2], unNo: 'UN 2451', erg: '122' },
  { source: 'osha', controlNo: 'OSHA-24', seq: '1', name: '矽甲烷 (Silane)', enName: 'Silane', casNo: '7803-62-5', state: '氣體', toxClass: '優先管理／自燃特氣', category: '職安署列管', appearance: '無色氣體，接觸空氣立即自燃爆炸', conc: '-', bulkQty: '-', instruments: [2], unNo: 'UN 2203', erg: '116' },
  { source: 'osha', controlNo: 'OSHA-25', seq: '1', name: '二氯甲烷', enName: 'Dichloromethane', casNo: '75-09-2', state: '液體', toxClass: '優先管理／致癌疑慮溶劑', category: '職安署列管', appearance: '無色高揮發重質液體，微甜味', conc: '≥1%', bulkQty: '-', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1593', erg: '160' }
];

export const NFA_CHEMICALS = [
  // 第一類：氧化性固體
  { source: 'nfa', controlNo: 'NFA-1-01', seq: '1', name: '氯酸鈉', enName: 'Sodium Chlorate', casNo: '7775-09-9', state: '固體', toxClass: '第 1 類氧化性固體', category: '消防署公共危險物品', appearance: '白色結晶粉末，遇有機物或撞擊易爆炸', conc: '管制量 50kg', bulkQty: '50', instruments: [5, 6], unNo: 'UN 1495', erg: '140' },
  { source: 'nfa', controlNo: 'NFA-1-02', seq: '1', name: '硝酸鉀', enName: 'Potassium Nitrate', casNo: '7757-79-1', state: '固體', toxClass: '第 1 類氧化性固體', category: '消防署公共危險物品', appearance: '白色結晶，強助燃性', conc: '管制量 300kg', bulkQty: '300', instruments: [5, 6], unNo: 'UN 1486', erg: '140' },
  { source: 'nfa', controlNo: 'NFA-1-03', seq: '1', name: '硝酸銨', enName: 'Ammonium Nitrate', casNo: '6484-52-2', state: '固體', toxClass: '第 1 類氧化性固體', category: '消防署公共危險物品', appearance: '白色顆粒或結晶，高溫密閉有爆炸風險', conc: '管制量 300kg', bulkQty: '300', instruments: [5, 6], unNo: 'UN 1942', erg: '140' },
  { source: 'nfa', controlNo: 'NFA-1-04', seq: '1', name: '過錳酸鉀', enName: 'Potassium Permanganate', casNo: '7722-64-7', state: '固體', toxClass: '第 1 類氧化性固體', category: '消防署公共危險物品', appearance: '深紫色晶體，強氧化劑', conc: '管制量 300kg', bulkQty: '300', instruments: [5, 8], unNo: 'UN 1490', erg: '140' },
  // 第二類：易燃固體
  { source: 'nfa', controlNo: 'NFA-2-01', seq: '1', name: '硫磺', enName: 'Sulfur', casNo: '7704-34-9', state: '固體', toxClass: '第 2 類易燃固體', category: '消防署公共危險物品', appearance: '黃色粉末或塊狀，燃燒產生劇毒 SO2', conc: '管制量 100kg', bulkQty: '100', instruments: [5, 8], unNo: 'UN 1350', erg: '133' },
  { source: 'nfa', controlNo: 'NFA-2-02', seq: '1', name: '赤磷', enName: 'Red Phosphorus', casNo: '7723-14-0', state: '固體', toxClass: '第 2 類易燃固體', category: '消防署公共危險物品', appearance: '暗紅色粉末，摩擦受熱易燃燒', conc: '管制量 100kg', bulkQty: '100', instruments: [5, 8], unNo: 'UN 1338', erg: '133' },
  { source: 'nfa', controlNo: 'NFA-2-03', seq: '1', name: '鎂粉／金屬鎂', enName: 'Magnesium', casNo: '7439-95-4', state: '固體', toxClass: '第 2 類易燃固體（禁水）', category: '消防署公共危險物品', appearance: '銀白色金屬或粉末，燃燒嚴禁用水滅火', conc: '管制量 500kg', bulkQty: '500', instruments: [8], unNo: 'UN 1418', erg: '138' },
  // 第三類：發火性液體／固體及禁水性物質
  { source: 'nfa', controlNo: 'NFA-3-01', seq: '1', name: '金屬鈉', enName: 'Sodium Metal', casNo: '7440-23-5', state: '固體', toxClass: '第 3 類禁水性物質', category: '消防署公共危險物品', appearance: '銀白色軟金屬，遇水劇烈爆炸產氫', conc: '管制量 10kg', bulkQty: '10', instruments: [8], unNo: 'UN 1428', erg: '138' },
  { source: 'nfa', controlNo: 'NFA-3-02', seq: '1', name: '金屬鉀', enName: 'Potassium Metal', casNo: '7440-09-7', state: '固體', toxClass: '第 3 類禁水性物質', category: '消防署公共危險物品', appearance: '銀白色軟金屬，遇水即燃爆', conc: '管制量 10kg', bulkQty: '10', instruments: [8], unNo: 'UN 2257', erg: '138' },
  { source: 'nfa', controlNo: 'NFA-3-03', seq: '1', name: '黃磷（白磷）', enName: 'White Phosphorus', casNo: '7723-14-0', state: '固體', toxClass: '第 3 類發火性物質', category: '消防署公共危險物品', appearance: '淡黃色蠟狀固體，接觸空氣自燃', conc: '管制量 20kg', bulkQty: '20', instruments: [8], unNo: 'UN 1381', erg: '136' },
  { source: 'nfa', controlNo: 'NFA-3-04', seq: '1', name: '碳化鈣（電石）', enName: 'Calcium Carbide', casNo: '75-20-7', state: '固體', toxClass: '第 3 類禁水性物質', category: '消防署公共危險物品', appearance: '灰黑色塊狀，遇水釋出易燃乙炔氣', conc: '管制量 300kg', bulkQty: '300', instruments: [8], unNo: 'UN 1402', erg: '138' },
  // 第四類：易燃液體及可燃液體
  { source: 'nfa', controlNo: 'NFA-4-01', seq: '1', name: '汽油', enName: 'Gasoline', casNo: '86290-81-5', state: '液體', toxClass: '第 4 類第一石油類（非水溶）', category: '消防署公共危險物品', appearance: '透明淡黃色揮發液體，極易燃爆', conc: '管制量 200L', bulkQty: '200', instruments: [2, 3, 4], unNo: 'UN 1203', erg: '128' },
  { source: 'nfa', controlNo: 'NFA-4-02', seq: '1', name: '乙醚', enName: 'Diethyl Ether', casNo: '60-29-7', state: '液體', toxClass: '第 4 類特殊易燃物', category: '消防署公共危險物品', appearance: '無色極易揮發液體，易形成過氧化物', conc: '管制量 50L', bulkQty: '50', instruments: [2, 3, 4], unNo: 'UN 1155', erg: '127' },
  { source: 'nfa', controlNo: 'NFA-4-03', seq: '1', name: '乙醇（酒精）', enName: 'Ethanol', casNo: '64-17-5', state: '液體', toxClass: '第 4 類醇類', category: '消防署公共危險物品', appearance: '無色揮發液體，具水溶性', conc: '管制量 400L', bulkQty: '400', instruments: [2, 3, 4, 5, 6], unNo: 'UN 1170', erg: '127' },
  { source: 'nfa', controlNo: 'NFA-4-04', seq: '1', name: '柴油', enName: 'Diesel Fuel', casNo: '68334-30-5', state: '液體', toxClass: '第 4 類第二石油類', category: '消防署公共危險物品', appearance: '淡黃至棕色油狀液體', conc: '管制量 1000L', bulkQty: '1000', instruments: [3, 5, 6], unNo: 'UN 1202', erg: '128' },
  { source: 'nfa', controlNo: 'NFA-4-05', seq: '1', name: '煤油', enName: 'Kerosene', casNo: '8008-20-6', state: '液體', toxClass: '第 4 類第二石油類', category: '消防署公共危險物品', appearance: '無色至淡黃色油狀液體', conc: '管制量 1000L', bulkQty: '1000', instruments: [3, 5, 6], unNo: 'UN 1223', erg: '128' },
  { source: 'nfa', controlNo: 'NFA-4-06', seq: '1', name: '二硫化碳', enName: 'Carbon Disulfide', casNo: '75-15-0', state: '液體', toxClass: '第 4 類特殊易燃物', category: '消防署公共危險物品', appearance: '無色至微黃揮發液體，自燃點極低', conc: '管制量 50L', bulkQty: '50', instruments: [2, 3, 4, 5], unNo: 'UN 1131', erg: '131' },
  // 第五類：自反應物質及有機過氧化物
  { source: 'nfa', controlNo: 'NFA-5-01', seq: '1', name: '過氧化丁酮 (MEKP)', enName: 'Methyl Ethyl Ketone Peroxide', casNo: '1338-23-4', state: '液體', toxClass: '第 5 類有機過氧化物', category: '消防署公共危險物品', appearance: '無色液體，受熱／撞擊／污染易爆炸', conc: '管制量 10kg', bulkQty: '10', instruments: [5, 6], unNo: 'UN 3101', erg: '146' },
  { source: 'nfa', controlNo: 'NFA-5-02', seq: '1', name: '偶氮二異丁腈 (AIBN)', enName: 'Azobisisobutyronitrile', casNo: '78-67-1', state: '固體', toxClass: '第 5 類自反應物質', category: '消防署公共危險物品', appearance: '白色結晶粉末，受熱分解放出氮氣與劇毒物', conc: '管制量 10kg', bulkQty: '10', instruments: [5, 6], unNo: 'UN 3234', erg: '149' },
  { source: 'nfa', controlNo: 'NFA-5-03', seq: '1', name: '過氧化苯甲醯 (BPO)', enName: 'Benzoyl Peroxide', casNo: '94-36-0', state: '固體', toxClass: '第 5 類有機過氧化物', category: '消防署公共危險物品', appearance: '白色顆粒或粉末，乾燥摩擦易爆', conc: '管制量 10kg', bulkQty: '10', instruments: [5, 6], unNo: 'UN 3102', erg: '146' },
  // 第六類：氧化性液體
  { source: 'nfa', controlNo: 'NFA-6-01', seq: '1', name: '過氯酸', enName: 'Perchloric Acid', casNo: '7601-90-3', state: '液體', toxClass: '第 6 類氧化性液體', category: '消防署公共危險物品', appearance: '無色發煙強酸，遇有機物極易爆炸', conc: '管制量 300kg', bulkQty: '300', instruments: [6], unNo: 'UN 1873', erg: '143' },
  { source: 'nfa', controlNo: 'NFA-6-02', seq: '1', name: '濃硝酸（>90%）', enName: 'Fuming Nitric Acid', casNo: '7697-37-2', state: '液體', toxClass: '第 6 類氧化性液體', category: '消防署公共危險物品', appearance: '紅棕色發煙液體，強烈氧化與腐蝕', conc: '管制量 300kg', bulkQty: '300', instruments: [2, 4], unNo: 'UN 2032', erg: '157' },
  { source: 'nfa', controlNo: 'NFA-6-03', seq: '1', name: '高濃度過氧化氫（>60%）', enName: 'Hydrogen Peroxide (>60%)', casNo: '7722-84-1', state: '液體', toxClass: '第 6 類氧化性液體', category: '消防署公共危險物品', appearance: '無色液體，遇催化物劇烈分解爆炸', conc: '管制量 300kg', bulkQty: '300', instruments: [5], unNo: 'UN 2015', erg: '143' }
];

// ERG（緊急應變指南）代表物質與類別預設隔離／下風疏散距離（單位：公尺）
export const ERG_PROFILES = {
  '氯': { guide: '124', smallIso: 60, smallDay: 300, smallNight: 1100, largeIso: 300, largeDay: 1800, largeNight: 4800, shelterNote: '高吸入毒性氣體（TIH）：下風處優先評估「室內就地避難」，緊閉門窗與空調；接近洩漏源區域強制疏散。' },
  '氨': { guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 600, largeNight: 1400, shelterNote: '刺激腐蝕性氣體：比空氣輕但高濃度仍會沿地擴散，下風處可先就地避難並準備濕毛巾掩口鼻，必要時上風疏散。' },
  '無水氨': { guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 600, largeNight: 1400, shelterNote: '刺激腐蝕性氣體：下風處優先關閉空調門窗就地避難；近源或儲槽破口處立即向上風處疏散。' },
  '氫氟酸': { guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 60, largeDay: 500, largeNight: 1100, shelterNote: '極高急毒與皮膚穿透性：人員禁止碰觸液體與酸霧，緊急應變必備葡萄糖酸鈣凝膠（敵腐靈）。' },
  '氟化氫': { guide: '125', smallIso: 30, smallDay: 100, smallNight: 300, largeIso: 60, largeDay: 600, largeNight: 1500, shelterNote: '劇毒腐蝕氣體（TIH）：下風處緊閉門窗關閉空調就地避難，並即時監測 HF 濃度。' },
  '氯化氫': { guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 600, largeNight: 1300, shelterNote: '強酸霧腐蝕氣體：避開低窪處，下風處先就地避難關閉通風設備，視偵測值決定是否撤離。' },
  '鹽酸': { guide: '157', smallIso: 50, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 300, largeNight: 600, shelterNote: '腐蝕性酸液／酸霧：小量洩漏隔離至少 50m；若起霧擴散至社區，建議室內緊閉門窗就地避難。' },
  '硫化氫': { guide: '117', smallIso: 30, smallDay: 100, smallNight: 300, largeIso: 100, largeDay: 500, largeNight: 1200, shelterNote: '劇毒且易燃氣體（嗅覺易麻痺）：嚴禁進入低窪處，下風處緊急疏散或迅速密閉就地避難。' },
  '二氧化硫': { guide: '125', smallIso: 30, smallDay: 100, smallNight: 300, largeIso: 100, largeDay: 600, largeNight: 1800, shelterNote: '有毒腐蝕性氣體：下風處優先就地避難並關閉所有進氣空調。' },
  '二硫化碳': { guide: '131', smallIso: 50, smallDay: 150, smallNight: 300, largeIso: 300, largeDay: 800, largeNight: 1600, shelterNote: '極度易燃有毒液體，蒸氣重於空氣易沿地面引爆：消除火源並大範圍疏散上風處。' },
  '苯': { guide: '130', smallIso: 50, smallDay: 150, smallNight: 300, largeIso: 300, largeDay: 800, largeNight: 800, shelterNote: '極易燃且具致癌毒性：若發生大型火災，儲槽須隔離 800m 以上防範爆燃。' },
  '甲苯': { guide: '130', smallIso: 50, smallDay: 100, smallNight: 200, largeIso: 300, largeDay: 800, largeNight: 800, shelterNote: '易燃有機溶劑：防爆斷電、嚴禁火源；下風處留意 VOC / LEL 監測濃度。' },
  '丙酮': { guide: '127', smallIso: 50, smallDay: 100, smallNight: 200, largeIso: 300, largeDay: 800, largeNight: 800, shelterNote: '高度易燃液體：蒸氣比空氣重，遠離火源並以抗醇泡沫或乾粉滅火。' },
  '氫氧化鈉': { guide: '154', smallIso: 25, smallDay: 50, smallNight: 100, largeIso: 50, largeDay: 100, largeNight: 200, shelterNote: '強鹼腐蝕液體：重點為防飛濺與圍堵防流入水溝，非高揮發性毒氣。' },
  '硫酸': { guide: '137', smallIso: 25, smallDay: 50, smallNight: 100, largeIso: 50, largeDay: 150, largeNight: 300, shelterNote: '強酸腐蝕（遇水劇烈放熱）：避免大量直射水柱，若冒酸霧須關閉空調就地避難。' },
  '硝酸': { guide: '157', smallIso: 50, smallDay: 100, smallNight: 300, largeIso: 100, largeDay: 300, largeNight: 800, shelterNote: '強氧化酸液（會釋出劇毒 NOx 紅煙）：下風處建議立即就地避難或向上風疏散。' }
};

export function getErgProfile(chem) {
  if (!chem) {
    return { guide: '通用', smallIso: 50, smallDay: 100, smallNight: 300, largeIso: 150, largeDay: 500, largeNight: 1000, shelterNote: '未知物質：一律採最高安全標準，上風處隔離並關閉空調等待儀器確認。' };
  }
  const name = String(chem.name || '');
  for (const [key, profile] of Object.entries(ERG_PROFILES)) {
    if (name.includes(key)) return { ...profile, matchedKey: key };
  }
  const state = String(chem.state || '');
  const tox = String(chem.toxClass || '');
  if (state.includes('氣')) {
    return {
      guide: chem.erg || '117/125',
      smallIso: 60, smallDay: 200, smallNight: 500,
      largeIso: 150, largeDay: 800, largeNight: 1800,
      shelterNote: '氣態危險物：若具高毒性或未知成分，下風處優先室內緊閉門窗關閉空調（就地避難），並即時偵測確認。'
    };
  }
  if (tox.includes('禁水') || tox.includes('第 3 類') || tox.includes('發火')) {
    return {
      guide: chem.erg || '138',
      smallIso: 50, smallDay: 150, smallNight: 300,
      largeIso: 150, largeDay: 500, largeNight: 800,
      shelterNote: '禁水／發火性物質：嚴禁直接用水滅火！須以乾粉／乾砂處理並警戒爆炸半徑。'
    };
  }
  if (tox.includes('易燃') || tox.includes('第 4 類')) {
    return {
      guide: chem.erg || '128',
      smallIso: 50, smallDay: 100, smallNight: 200,
      largeIso: 300, largeDay: 800, largeNight: 800,
      shelterNote: '易燃液體：防爆、切斷火源；若捲入火災儲槽區域須擴大隔離至 800 公尺防爆燃。'
    };
  }
  if (state.includes('固')) {
    return {
      guide: chem.erg || '154',
      smallIso: 25, smallDay: 50, smallNight: 100,
      largeIso: 50, largeDay: 150, largeNight: 300,
      shelterNote: '固態危害物：避免揚塵擴散，關閉鄰近抽排風並以濕潤方式謹慎圍堵回收。'
    };
  }
  return {
    guide: chem.erg || '153',
    smallIso: 50, smallDay: 100, smallNight: 200,
    largeIso: 100, largeDay: 300, largeNight: 600,
    shelterNote: '一般毒化／腐蝕液體：保持上風處隔離，防止流入排水溝與敏感水體；若產生揮發煙霧請就地避難。'
  };
}

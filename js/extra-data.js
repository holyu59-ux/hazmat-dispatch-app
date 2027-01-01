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
// 並附依安全資料表（SDS）整理之防護衣等級、現場安全建議、救災防護措施與 ERPG-1/2/3 參考濃度
export const ERG_PROFILES = {
  '氯': {
    guide: '124', smallIso: 60, smallDay: 300, smallNight: 1100, largeIso: 300, largeDay: 1800, largeNight: 4800,
    shelterNote: '高吸入毒性氣體（TIH）：下風處優先評估「室內就地避難」，緊閉門窗與空調；接近洩漏源區域強制疏散。',
    ppeLevel: 'A 級',
    ppeDetail: '全包覆氣密式化學防護衣（建議丁基橡膠／Viton 或 Tychem TK 材質）＋正壓式自給空氣呼吸器（SCBA）＋雙層耐氯手套與安全靴。',
    safetyAdvice: '黃綠色劇毒強氧化氣體，比空氣重（蒸氣密度 2.5）會蓄積於低窪處與地下室；嚴禁接觸氨水、氫氣、易燃物與有機溶劑，以免引起燃爆或劇烈反應。',
    rescueMeasures: [
      '全程由上風處接近，未著 A 級氣密防護與 SCBA 嚴禁進入熱區。',
      '執行雙人同進同出（Buddy System），隨時回報 SCBA 氣瓶殘壓與人員狀態。',
      '勿將水柱直接噴入液氯洩漏口，以免加速揮發產生大量毒霧；可用水霧幕攔截稀釋氯氣雲。',
      '人員撤出熱區須先完成除污沖淋，若吸入異常立即移至空氣新鮮處並給氧送醫。'
    ],
    erpg: { e1: '1', e2: '3', e3: '20', unit: 'ppm' }
  },
  '氨': {
    guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 600, largeNight: 1400,
    shelterNote: '刺激腐蝕性氣體：比空氣輕但高濃度冷霧仍會沿地擴散，下風處可先就地避難並準備濕毛巾掩口鼻，必要時上風疏散。',
    ppeLevel: 'A 級',
    ppeDetail: '氣密式全包覆耐鹼化學防護衣（丁基橡膠／氯丁橡膠）＋正壓式 SCBA（低濃度確認後外圍支援可評估 B 級）。',
    safetyAdvice: '具強烈刺激性與腐蝕性，遇水生成強鹼氨水並放熱；嚴禁與氯氣、次氯酸鈉（漂白水）、強酸接觸，高濃度下具爆炸風險（15–28%）。',
    rescueMeasures: [
      '進入高濃度區前先以 LEL 與氨氣偵測儀確認濃度，嚴禁攜帶火源。',
      '優先尋找並關閉緊急遮斷閥，同時啟動水霧吸收稀釋氨氣（防範高濃度廢水流入水溝）。',
      '人員眼睛或皮膚接觸時，立即以大量清水連續沖洗至少 15–20 分鐘。',
      '撤離熱區後確實執行水霧除污，並檢查人員是否有遲發性肺水腫症狀。'
    ],
    erpg: { e1: '25', e2: '150', e3: '750', unit: 'ppm' }
  },
  '無水氨': {
    guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 600, largeNight: 1400,
    shelterNote: '刺激腐蝕性氣體：下風處優先關閉空調門窗就地避難；近源或儲槽破口處立即向上風處疏散。',
    ppeLevel: 'A 級',
    ppeDetail: '全包覆氣密式化學防護衣＋正壓式 SCBA＋低溫防凍手套（液氨洩漏具低溫凍傷風險）。',
    safetyAdvice: '液態無水氨蒸發極速吸熱（沸點 -33.3°C），接觸皮膚會造成嚴重凍傷與鹼性灼傷；禁與氯氣、次氯酸鈉與強酸混合。',
    rescueMeasures: [
      '嚴防液氨飛濺造成凍傷，接近鋼瓶／槽車時須全程保持上風與側面站位。',
      '優先關閉氣瓶閥或緊急遮斷閥，並開啟洗滌塔（Scrubber）全速抽氣。',
      '以大量水霧吸收氣體並冷卻受熱容器，但避免水柱直射液氨洩漏點。',
      '雙人小組輪替作業，出熱區後確實除污並留意呼吸道刺激與視力變化。'
    ],
    erpg: { e1: '25', e2: '150', e3: '750', unit: 'ppm' }
  },
  '氫氟酸': {
    guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 60, largeDay: 500, largeNight: 1100,
    shelterNote: '極高急毒與皮膚穿透性：人員禁止碰觸液體與酸霧，緊急應變必備葡萄糖酸鈣凝膠（敵腐靈）。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級全包覆耐酸氣密防護衣＋正壓式 SCBA＋丁基橡膠／氯丁橡膠雙層手套；急救箱必備「敵腐靈（Hexafluorine）」或「葡萄糖酸鈣凝膠」。',
    safetyAdvice: '劇毒且具致命皮膚穿透性，初期接觸可能無明顯痛感，數小時內恐引發低血鈣症致死；嚴禁接觸玻璃、陶瓷、金屬及強鹼。',
    rescueMeasures: [
      '救災現場必須於暖區備妥葡萄糖酸鈣凝膠與急救沖淋站，方可派員進場。',
      '絕對禁止單人進入熱區；出熱區立即徹底除污，嚴禁直接脫除疑似污染內層裝備。',
      '若皮膚沾染：立即以大量清水或敵腐靈沖洗後，持續塗抹葡萄糖酸鈣凝膠並緊急送醫（主動告知醫院為 HF 曝露）。',
      '含氟廢液嚴禁流入一般排水溝，須完整圍堵截流。'
    ],
    erpg: { e1: '2', e2: '20', e3: '50', unit: 'ppm' }
  },
  '氟化氫': {
    guide: '125', smallIso: 30, smallDay: 100, smallNight: 300, largeIso: 60, largeDay: 600, largeNight: 1500,
    shelterNote: '劇毒腐蝕氣體（TIH）：下風處緊閉門窗關閉空調就地避難，並即時監測 HF 濃度。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級全包覆氣密防護衣＋正壓式 SCBA＋耐酸雙層手套；現場常備葡萄糖酸鈣凝膠／敵腐靈。',
    safetyAdvice: '無色劇毒強腐蝕氣體，遇潮濕空氣形成白色酸霧；穿透皮膚與腐蝕骨骼風險極高，禁與玻璃、強鹼及金屬接觸。',
    rescueMeasures: [
      '進場人員須全副 A 級氣密防護，並即時以固定／攜帶式 HF 偵測器監控。',
      '優先確認氣源遮斷與洗滌塔運作，利用水霧抑霧稀釋但留意含氟廢水收集。',
      '任一人員若懷疑吸入或接觸，即使暫無疼痛仍須立刻後送醫療處置。',
      '嚴格控管熱區進出名單與時間，做好除污廢水隔離。'
    ],
    erpg: { e1: '2', e2: '20', e3: '50', unit: 'ppm' }
  },
  '氯化氫': {
    guide: '125', smallIso: 30, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 600, largeNight: 1300,
    shelterNote: '強酸霧腐蝕氣體：避開低窪處，下風處先就地避難關閉通風設備，視偵測值決定是否撤離。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級氣密防護衣（高濃度氣體洩漏）或 B 級耐酸防護衣（酸霧稀釋區）＋正壓式 SCBA＋丁基／氯丁橡膠手套。',
    safetyAdvice: '遇濕空氣立即形成白煙酸霧，比空氣重易蓄積低處；與金屬反應會釋出易燃爆炸氫氣，禁與強鹼、次氯酸鈉混觸。',
    rescueMeasures: [
      '保持上風處作業，避開地下室與排水溝低窪處。',
      '以水霧幕稀釋壓制酸霧，避免高壓水柱直接沖擊洩漏源造成噴濺。',
      '圍堵中和含酸消防廢水，防止流入雨水溝或河川。',
      '接觸皮膚或眼睛立即沖水至少 15 分鐘並留意呼吸困難症狀。'
    ],
    erpg: { e1: '3', e2: '20', e3: '150', unit: 'ppm' }
  },
  '鹽酸': {
    guide: '157', smallIso: 50, smallDay: 100, smallNight: 200, largeIso: 100, largeDay: 300, largeNight: 600,
    shelterNote: '腐蝕性酸液／酸霧：小量洩漏隔離至少 50m；若起霧擴散至社區，建議室內緊閉門窗就地避難。',
    ppeLevel: 'B 級',
    ppeDetail: 'B 級防潑濺耐酸化學防護衣＋正壓式 SCBA（大量酸霧時改用 A 級氣密）＋丁基／氯丁橡膠手套與耐酸雨靴。',
    safetyAdvice: '強無機酸腐蝕性液體，揮發酸霧具強烈刺激性；嚴禁與次氯酸鈉（會釋出劇毒氯氣）、強鹼（劇烈放熱噴濺）及活性金屬接觸。',
    rescueMeasures: [
      '使用耐酸吸液棉、蘇打灰或石灰謹慎中和圍堵，中和時留意放熱與 CO2 氣泡噴濺。',
      '避免水柱直接射入濃酸儲槽或液池，防範酸霧擴大。',
      '確認槽體與法蘭區無氫氣（H2）蓄積，防止金屬腐蝕產氫引爆。',
      '出熱區後以大量清水除污，檢查防護裝備是否破損腐蝕。'
    ],
    erpg: { e1: '3', e2: '20', e3: '150', unit: 'ppm' }
  },
  '硫化氫': {
    guide: '117', smallIso: 30, smallDay: 100, smallNight: 300, largeIso: 100, largeDay: 500, largeNight: 1200,
    shelterNote: '劇毒且易燃氣體（嗅覺易麻痺）：嚴禁進入低窪處，下風處緊急疏散或迅速密閉就地避難。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級氣密式防火／防靜電化學防護衣＋正壓式 SCBA＋防靜電安全靴。',
    safetyAdvice: '極危險！低濃度有臭蛋味，超過 100 ppm 會快速造成嗅覺麻痺而無自覺中毒昏迷；且比空氣重易聚於人孔、污水槽與地下室，具高度爆炸性。',
    rescueMeasures: [
      '絕對不可憑「有沒有聞到臭味」判斷安全！一律依偵測器讀值為準。',
      '進場前完成通風與 LEL／H2S 雙重偵測，排除一切火源與靜電。',
      '嚴禁未戴 SCBA 進入人孔、坑槽救援，防止連鎖倒地事故。',
      '發現人員昏迷立刻由全防護人員拖至上風處，實施急救並緊急送醫。'
    ],
    erpg: { e1: '0.1', e2: '30', e3: '100', unit: 'ppm' }
  },
  '二氧化硫': {
    guide: '125', smallIso: 30, smallDay: 100, smallNight: 300, largeIso: 100, largeDay: 600, largeNight: 1800,
    shelterNote: '有毒腐蝕性氣體：下風處優先就地避難並關閉所有進氣空調。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級全包覆氣密防護衣＋正壓式 SCBA＋丁基橡膠手套。',
    safetyAdvice: '無色劇毒刺激氣體，比空氣重（蒸氣密度 2.26）；遇水形成腐蝕性亞硫酸，強烈刺激眼部與呼吸道，恐致支氣管痙攣。',
    rescueMeasures: [
      '由上風處接近，避免進入低窪處與煙霧帶。',
      '以水霧攔截吸收氣體，但須留意廢水酸化與截流處理。',
      '雙人小組作業，隨時追蹤人員氣瓶存量與無線電聯繫。',
      '人員離開熱區立即除污，若有氣喘或胸悶症狀優先後送就醫。'
    ],
    erpg: { e1: '0.3', e2: '3', e3: '15', unit: 'ppm' }
  },
  '二硫化碳': {
    guide: '131', smallIso: 50, smallDay: 150, smallNight: 300, largeIso: 300, largeDay: 800, largeNight: 1600,
    shelterNote: '極度易燃有毒液體，蒸氣重於空氣易沿地面引爆：消除火源並大範圍疏散上風處。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級氣密防靜電防護衣＋正壓式 SCBA＋Viton 或層壓膜耐化手套＋無火花工具。',
    safetyAdvice: '自燃溫度極低（約 90°C，熱蒸氣管線或燈泡表面即可點燃！），蒸氣重且燃燒產生劇毒 SO2；極高靜電爆炸風險。',
    rescueMeasures: [
      '立即切斷現場所有火源、非防爆電器與高溫熱表面。',
      '嚴禁使用金屬摩擦工具，以防產生火花引爆蒸氣雲。',
      '滅火優先使用泡沫、CO2 或乾粉；注意火場產生劇毒 SO2 煙霧。',
      '全程監測 LEL，人員撤出後確實除污與通風換氣。'
    ],
    erpg: { e1: '1', e2: '50', e3: '500', unit: 'ppm' }
  },
  '苯': {
    guide: '130', smallIso: 50, smallDay: 150, smallNight: 300, largeIso: 300, largeDay: 800, largeNight: 800,
    shelterNote: '極易燃且具致癌毒性：若發生大型火災，儲槽須隔離 800m 以上防範爆燃。',
    ppeLevel: 'B 級',
    ppeDetail: 'B 級耐溶劑防靜電化學防護衣＋正壓式 SCBA＋Viton／丁基橡膠手套（避免一般乳膠／薄丁腈手套，極易滲透）。',
    safetyAdvice: '第一級致癌物且閃火點極低（-11°C），蒸氣比空氣重易沿地面流竄回火；具皮膚吸收毒性與強烈靜電火災風險。',
    rescueMeasures: [
      '嚴格實施防爆斷電與靜電接地，嚴禁任何點火源。',
      '進場人員全程佩戴 SCBA，使用 PID 持續追蹤苯蒸氣濃度與 LEL。',
      '以抗醇泡沫覆蓋液面抑制揮發，避免直射水柱造成燃燒液體擴散。',
      '建立嚴格除污線，污染防護衣與吸附棉須密封標示為有害事業廢棄物。'
    ],
    erpg: { e1: '50', e2: '150', e3: '1000', unit: 'ppm' }
  },
  '甲苯': {
    guide: '130', smallIso: 50, smallDay: 100, smallNight: 200, largeIso: 300, largeDay: 800, largeNight: 800,
    shelterNote: '易燃有機溶劑：防爆斷電、嚴禁火源；下風處留意 VOC / LEL 監測濃度。',
    ppeLevel: 'B 級',
    ppeDetail: 'B 級耐溶劑防靜電防護衣＋SCBA（確認低濃度通風區可降為 C 級＋有機蒸氣濾毒罐）＋Viton／層壓膜手套。',
    safetyAdvice: '閃火點 4°C，極易燃；蒸氣重於空氣（蒸氣密度 3.1），易在溝渠與地下室聚集引起爆燃；長期或高濃度吸入影響中樞神經。',
    rescueMeasures: [
      '優先管制火源與靜電，並以無火花工具進行圍堵回收。',
      '使用抗醇泡沫、CO2 或乾粉滅火，水霧僅供冷卻鄰近儲槽。',
      '持續量測下風處 VOC 與 LEL（達 10% LEL 立即警示，25% 強制撤離）。',
      '皮膚接觸後以肥皂與清水徹底洗淨。'
    ],
    erpg: { e1: '50', e2: '300', e3: '1000', unit: 'ppm' }
  },
  '丙酮': {
    guide: '127', smallIso: 50, smallDay: 100, smallNight: 200, largeIso: 300, largeDay: 800, largeNight: 800,
    shelterNote: '高度易燃液體：蒸氣比空氣重，遠離火源並以抗醇泡沫或乾粉滅火。',
    ppeLevel: 'C 級',
    ppeDetail: 'C 級防靜電耐溶劑工作服＋全面罩有機蒸氣濾毒罐（密閉高濃度或火場改用 B 級＋SCBA）＋丁基橡膠手套。',
    safetyAdvice: '閃火點極低（-20°C），具水溶性（一般泡沫會被破壞失效！）；易與強氧化劑（如雙氧水、硝酸）劇烈反應或形成爆炸性過氧化物。',
    rescueMeasures: [
      '切斷所有火源，避免靜電放電。',
      '滅火必須使用「抗醇型泡沫（AR-AFFF）」、乾粉或 CO2。',
      '以大量水稀釋沖洗須嚴防流入雨水溝造成水體污染與溝渠爆燃。',
      '監測人員頭暈、眼部刺激症狀並確保現場通風。'
    ],
    erpg: { e1: '200', e2: '1000', e3: '8500', unit: 'ppm' }
  },
  '氫氧化鈉': {
    guide: '154', smallIso: 25, smallDay: 50, smallNight: 100, largeIso: 50, largeDay: 100, largeNight: 200,
    shelterNote: '強鹼腐蝕液體：重點為防飛濺與圍堵防流入水溝，非高揮發性毒氣。',
    ppeLevel: 'B 級',
    ppeDetail: 'B 級耐鹼化學防護衣＋全面罩護目鏡（或搭配 SCBA 防鹼霧）＋橡膠／氯丁橡膠手套與長筒防滑雨靴。',
    safetyAdvice: 'pH 高達 14，造成組織液化性深層灼傷；遇水或酸劇烈放熱噴濺，接觸鋁、鋅、錫等金屬會產生易燃氫氣。',
    rescueMeasures: [
      '嚴防地面濕滑跌倒造成全身鹼液灼傷，作業步伐須穩重。',
      '先以吸液棉或乾燥砂土圍堵回收，殘液以弱酸小心中和至 pH 6–9 後收集。',
      '眼睛或皮膚接觸立即以大量清水連續沖洗至少 20–30 分鐘並送醫。',
      '切勿與強酸（如鹽酸、硫酸）直接混倒中和，以防劇烈沸騰噴濺。'
    ]
  },
  '硫酸': {
    guide: '137', smallIso: 25, smallDay: 50, smallNight: 100, largeIso: 50, largeDay: 150, largeNight: 300,
    shelterNote: '強酸腐蝕（遇水劇烈放熱）：避免大量直射水柱，若冒酸霧須關閉空調就地避難。',
    ppeLevel: 'B 級',
    ppeDetail: 'B 級耐濃酸化學防護衣＋正壓式 SCBA（大量發煙時升級 A 級）＋丁基／Viton 耐酸手套與雨靴。',
    safetyAdvice: '強脫水與氧化腐蝕性；遇水會瞬間沸騰飛濺並放大量熱！與金屬反應會釋放氫氣，與有機物／糖類／紙張接觸恐起火碳化。',
    rescueMeasures: [
      '絕對禁止直接將水灌入濃硫酸槽或洩漏液池！',
      '以乾燥砂土、惰性吸附棉圍堵吸收，防止酸液接觸排水溝或有機可燃物。',
      '人員沾染時先抖除多餘酸液，再迅速以「大量流動清水」連續沖洗至少 20 分鐘。',
      '若現場產生 SO2/SO3 酸霧，立即於上風處警戒並升級呼吸防護。'
    ],
    erpg: { e1: '2', e2: '10', e3: '120', unit: 'mg/m³' }
  },
  '硝酸': {
    guide: '157', smallIso: 50, smallDay: 100, smallNight: 300, largeIso: 100, largeDay: 300, largeNight: 800,
    shelterNote: '強氧化酸液（會釋出劇毒 NOx 紅煙）：下風處建議立即就地避難或向上風疏散。',
    ppeLevel: 'A 級',
    ppeDetail: 'A 級氣密式耐酸防護衣（冒紅棕 NOx 煙時必須）或 B 級耐酸衣＋正壓式 SCBA＋氟橡膠（Viton）／丁基手套。',
    safetyAdvice: '強氧化性與強腐蝕性，遇木屑、布料、有機溶劑或金屬會劇烈反應起火並釋出劇毒紅棕色二氧化氮（NO2）煙霧，具有遲發性肺水腫風險。',
    rescueMeasures: [
      '若看到紅棕色煙霧代表已分解產出劇毒 NOx，立即擴大隔離並升級 A 級防護。',
      '遠離一切可燃有機物，禁止使用木屑或一般紙類吸附棉擦拭！須用無機惰性吸附材。',
      '受曝露人員即使初期無明顯不適，仍須留院觀察是否出現遲發性肺水腫。',
      '嚴禁直接與氨水、強鹼或有機溶劑混合。'
    ]
  }
};

export function getErgProfile(chem) {
  if (!chem) {
    return {
      guide: '通用', smallIso: 50, smallDay: 100, smallNight: 300, largeIso: 150, largeDay: 500, largeNight: 1000,
      shelterNote: '未知物質：一律採最高安全標準，上風處隔離並關閉空調等待儀器確認。',
      ppeLevel: 'A 級',
      ppeDetail: '未確認成分前採最高標準：A 級全包覆氣密防護衣＋正壓式 SCBA＋雙層耐化手套。',
      safetyAdvice: '未知化學品具燃爆、毒害或禁水潛在風險，嚴禁直接碰觸、嗅聞或盲目沖水。',
      rescueMeasures: [
        '一律由上風處保持安全距離初步觀察與儀器遠距快篩。',
        '雙人同進同出（Buddy System），確認現場是否有冒煙、異味、結晶或容器膨脹。',
        '完成採樣或儀器確認（FTIR／拉曼／GC-MS／XRF）後再調整防護等級與應變工法。',
        '建立熱／暖／冷三區並預備緊急除污沖淋設備。'
      ]
    };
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
      shelterNote: '氣態危險物：若具高毒性或未知成分，下風處優先室內緊閉門窗關閉空調（就地避難），並即時偵測確認。',
      ppeLevel: 'A 級',
      ppeDetail: 'A 級氣密式化學防護衣＋正壓式 SCBA＋耐化雙層手套。',
      safetyAdvice: '氣態物質擴散迅速，須特別留意是否比空氣重（低窪蓄積）及是否兼具易燃爆炸與腐蝕毒性，先依 SDS 確認禁水與不相容性。',
      rescueMeasures: [
        '全程維持上風位置，避開地下室、排水溝等低窪區域。',
        '進入熱區前先以偵測器確認 LEL、氧氣濃度及毒性氣體濃度。',
        '雙人小組進出並控管氣瓶殘壓，出熱區立即完成除污。',
        '優先嘗試遠距關閉氣源或啟動洗滌塔抽氣。'
      ]
    };
  }
  if (tox.includes('禁水') || tox.includes('第 3 類') || tox.includes('發火')) {
    return {
      guide: chem.erg || '138',
      smallIso: 50, smallDay: 150, smallNight: 300,
      largeIso: 150, largeDay: 500, largeNight: 800,
      shelterNote: '禁水／發火性物質：嚴禁直接用水滅火！須以乾粉／乾砂處理並警戒爆炸半徑。',
      ppeLevel: 'B 級',
      ppeDetail: '阻燃防護服（或 B 級防護衣）＋正壓式 SCBA＋耐熱防火手套與面罩（嚴禁穿戴易產生靜電衣物）。',
      safetyAdvice: '接觸水份或潮濕空氣可能劇烈放熱、自燃甚至釋放易燃爆炸性氫氣／乙炔氣體；嚴禁使用水柱或泡沫滅火。',
      rescueMeasures: [
        '絕對禁用清水或含水滅火劑！現場備妥 D 類滅火器、乾砂或乾燥蛭石。',
        '防止雨水或消防廢水流入存放區。',
        '人員保持安全爆破距離，必要時採防禦性隔離監控。',
        '皮膚接觸粉末應先輕拍／刷除乾粉，再依 SDS 指示處理。'
      ]
    };
  }
  if (tox.includes('易燃') || tox.includes('第 4 類')) {
    return {
      guide: chem.erg || '128',
      smallIso: 50, smallDay: 100, smallNight: 200,
      largeIso: 300, largeDay: 800, largeNight: 800,
      shelterNote: '易燃液體：防爆、切斷火源；若捲入火災儲槽區域須擴大隔離至 800 公尺防爆燃。',
      ppeLevel: 'B 級',
      ppeDetail: 'B 級耐溶劑防靜電防護衣＋SCBA（通風良好低濃度外圍支援可降為 C 級＋有機蒸氣濾毒罐）＋Viton／丁基手套。',
      safetyAdvice: '低閃火點蒸氣易沿地面流竄引爆，須全面切斷火源與防爆接地；遠離強氧化劑。',
      rescueMeasures: [
        '使用防爆設備與無火花工具，持續監測 LEL 與 VOC 濃度。',
        '醇類／水溶性溶劑須用抗醇泡沫，非水溶性油品可用一般泡沫／乾粉／CO2。',
        '防止液體流入下水道引起地下管線氣爆與水體污染。',
        '作業結束確實除污並以密閉容器回收吸附材。'
      ]
    };
  }
  if (state.includes('固')) {
    return {
      guide: chem.erg || '154',
      smallIso: 25, smallDay: 50, smallNight: 100,
      largeIso: 50, largeDay: 150, largeNight: 300,
      shelterNote: '固態危害物：避免揚塵擴散，關閉鄰近抽排風並以濕潤方式謹慎圍堵回收。',
      ppeLevel: 'C 級',
      ppeDetail: 'C 級防塵耐化防護衣＋全面罩／P100 高效防塵濾罐（高毒性或未知粉塵升級 B 級＋SCBA）＋耐化手套。',
      safetyAdvice: '留意粉塵吸入毒性、皮膚吸收風險及氧化性固體遇有機物摩擦易爆特性。',
      rescueMeasures: [
        '避免強風或掃帚乾掃造成揚塵二次擴散。',
        '關閉鄰近通風空調，以濕潤方式（禁水性除外）或專用吸塵設備回收。',
        '出熱區後以專用袋密封污染防護衣具並徹底清潔暴露部位。',
        '對照 SDS 確認後續處置與醫療追蹤要求。'
      ]
    };
  }
  return {
    guide: chem.erg || '153',
    smallIso: 50, smallDay: 100, smallNight: 200,
    largeIso: 100, largeDay: 300, largeNight: 600,
    shelterNote: '一般毒化／腐蝕液體：保持上風處隔離，防止流入排水溝與敏感水體；若產生揮發煙霧請就地避難。',
    ppeLevel: 'B 級',
    ppeDetail: 'B 級耐化學防潑濺防護衣＋正壓式 SCBA（確認低揮發且無急毒氣體後可評估 C 級）＋雙層耐化手套與雨靴。',
    safetyAdvice: '須優先核對廠家 SDS 確認酸鹼性、揮發性、禁水性與不相容物質禁忌。',
    rescueMeasures: [
      '由上風處接近，使用吸液棉或沙袋圍堵防範流入雨水溝。',
      '以現場偵測儀器持續追蹤 VOC／氣體濃度變化。',
      '雙人同進同出並預備緊急沖淋與除污設備。',
      '收集之污染吸附材與廢液須密封標示並依規清運。'
    ]
  };
}

(() => {
  'use strict';

  /* =========================================================
     1. 数据：物品、类别与来源
     价格锚点参考公开资料整理，仅作演示校准，不代表官方实时价格
     ========================================================= */
  const CATEGORIES = {
    ammo: { label: '子弹', icon: 'i-ammo', cls: 'cat-ammo' },
    gun: { label: '枪械', icon: 'i-gun', cls: 'cat-gun' },
    gear: { label: '装备', icon: 'i-gear', cls: 'cat-gear' },
    med: { label: '医疗', icon: 'i-med', cls: 'cat-med' },
    mod: { label: '配件', icon: 'i-mod', cls: 'cat-mod' }
  };
  const CATEGORY_ORDER = ['ammo', 'gun', 'gear', 'med', 'mod'];

  const SOURCES = {
    market: { label: '市场', short: '市场', type: 'market' },
    joel: { label: '乔尔·加里森', short: '乔尔', type: 'contact' },
    evita: { label: '艾薇塔', short: '艾薇塔', type: 'contact' },
    deke: { label: '迪克·文森', short: '迪克', type: 'contact' },
    vlad: { label: '弗拉德伦', short: '弗拉德伦', type: 'contact' },
    thomas: { label: '托马斯·爱德华', short: '托马斯', type: 'contact' },
    randall: { label: '兰德尔·费舍', short: '兰德尔', type: 'contact' }
  };
  const SOURCE_ORDER = ['market', 'joel', 'evita', 'deke', 'vlad', 'thomas', 'randall'];

  const RAW_ITEMS = [
    // ---------- 子弹 ----------
    { id: 'ammo-m995', name: '5.56×45 M995', short: '5.56×45mm · 6级穿甲弹', cat: 'ammo', src: 'thomas', base: 3420, vol: 0.044, amp: 0.055, slope: 0.10, ratio: 0.90, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-m855a1', name: '5.56×45 M855A1', short: '5.56×45mm · 4级穿甲弹', cat: 'ammo', src: 'joel', base: 1180, vol: 0.032, amp: 0.040, slope: -0.02, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-m61', name: '7.62×51 M61', short: '7.62×51mm · 6级穿甲弹', cat: 'ammo', src: 'randall', base: 4280, vol: 0.048, amp: 0.060, slope: 0.11, ratio: 0.91, unit: '发', tick: 1, qty: 60, qtyPresets: [30, 60, 120] },
    { id: 'ammo-m80', name: '7.62×51 M80', short: '7.62×51mm · 4级全威力弹', cat: 'ammo', src: 'thomas', base: 1650, vol: 0.034, amp: 0.045, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-bp', name: '7.62×39 BP', short: '7.62×39mm · 5级穿甲弹', cat: 'ammo', src: 'vlad', base: 1920, vol: 0.036, amp: 0.048, slope: 0.05, ratio: 0.87, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-bs', name: '5.45×39 BS', short: '5.45×39mm · 5级穿甲弹', cat: 'ammo', src: 'vlad', base: 1480, vol: 0.032, amp: 0.042, slope: 0.03, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-pp', name: '5.45×39 PP', short: '5.45×39mm · 3级钢芯弹', cat: 'ammo', src: 'vlad', base: 410, vol: 0.026, amp: 0.032, slope: -0.03, ratio: 0.91, unit: '发', tick: 1, qty: 300, qtyPresets: [120, 300, 600] },
    { id: 'ammo-sp6', name: '9×39 SP-6', short: '9×39mm · 5级亚音速弹', cat: 'ammo', src: 'vlad', base: 1760, vol: 0.040, amp: 0.052, slope: 0.07, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-338ap', name: '.338 Lapua AP', short: '.338 LM · 6级反器材弹', cat: 'ammo', src: 'market', base: 12800, vol: 0.058, amp: 0.080, slope: 0.16, unit: '发', tick: 10, qty: 20, qtyPresets: [10, 20, 50] },
    { id: 'ammo-snb', name: '7.62×54R SNB', short: '7.62×54R · 6级狙击弹', cat: 'ammo', src: 'vlad', base: 2150, vol: 0.042, amp: 0.055, slope: 0.04, ratio: 0.86, unit: '发', tick: 1, qty: 60, qtyPresets: [30, 60, 120] },
    { id: 'ammo-45ap', name: '.45 ACP AP', short: '.45 ACP · 4级手枪弹', cat: 'ammo', src: 'joel', base: 780, vol: 0.028, amp: 0.035, slope: -0.01, ratio: 0.90, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-pbp', name: '9×19 7N31', short: '9×19mm · 穿甲手枪弹', cat: 'ammo', src: 'joel', base: 520, vol: 0.026, amp: 0.030, slope: 0.00, ratio: 0.90, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    // ---------- 目录全量子弹（66 件，字段由 KamonaStats 目录生成；联系人价为演示） ----------
    { id: 'ammo-k202010001', name: '7.62×39 HP', short: '7.62×39mm · 狩猎弹', cat: 'ammo', src: 'vlad', base: 980, vol: 0.034, amp: 0.044, slope: 0.04, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202010002', name: '7.62×39 US', short: '7.62×39mm · 亚音速弹', cat: 'ammo', src: 'vlad', base: 1680, vol: 0.034, amp: 0.044, slope: 0.04, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202010003', name: '7.62×39 PS', short: '7.62×39mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 1120, vol: 0.034, amp: 0.044, slope: 0.04, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202010005', name: '7.62×39 T45M', short: '7.62×39mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1400, vol: 0.034, amp: 0.044, slope: 0.04, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202010006', name: '7.62×39 LP', short: '7.62×39mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 1120, vol: 0.034, amp: 0.044, slope: 0.04, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202010007', name: '7.62×39 AP', short: '7.62×39mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1400, vol: 0.034, amp: 0.044, slope: 0.04, ratio: 0.88, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202020001', name: '7.62×54 LPS', short: '7.62×54mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 1440, vol: 0.042, amp: 0.055, slope: 0.04, ratio: 0.86, unit: '发', tick: 1, qty: 60, qtyPresets: [30, 60, 120] },
    { id: 'ammo-k202020002', name: '7.62×54 7BT1', short: '7.62×54mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1800, vol: 0.042, amp: 0.055, slope: 0.04, ratio: 0.86, unit: '发', tick: 1, qty: 60, qtyPresets: [30, 60, 120] },
    { id: 'ammo-k202020003', name: '7.62×54 7N37', short: '7.62×54mm · 穿甲弹', cat: 'ammo', src: 'vlad', base: 3060, vol: 0.042, amp: 0.055, slope: 0.04, ratio: 0.86, unit: '发', tick: 1, qty: 60, qtyPresets: [30, 60, 120] },
    { id: 'ammo-k202020004', name: '7.62×54 T46M', short: '7.62×54mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1800, vol: 0.042, amp: 0.055, slope: 0.04, ratio: 0.86, unit: '发', tick: 1, qty: 60, qtyPresets: [30, 60, 120] },
    { id: 'ammo-k202030001', name: '5.56×45 HP', short: '5.56×45mm · 狩猎弹', cat: 'ammo', src: 'thomas', base: 1050, vol: 0.036, amp: 0.046, slope: 0.04, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202030002', name: '5.56×45 FMJ', short: '5.56×45mm · 狩猎弹', cat: 'ammo', src: 'thomas', base: 1050, vol: 0.036, amp: 0.046, slope: 0.04, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202030003', name: '5.56×45 M855', short: '5.56×45mm · 通用弹', cat: 'ammo', src: 'thomas', base: 1500, vol: 0.036, amp: 0.046, slope: 0.04, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202030006', name: '5.56×45 M193', short: '5.56×45mm · 通用弹', cat: 'ammo', src: 'thomas', base: 1500, vol: 0.036, amp: 0.046, slope: 0.04, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202030099', name: '5.56×45 A2', short: '5.56×45mm · 穿甲弹', cat: 'ammo', src: 'thomas', base: 2550, vol: 0.036, amp: 0.046, slope: 0.04, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202040001', name: '9×19 PSO', short: '9×19mm · 狩猎弹', cat: 'ammo', src: 'joel', base: 315, vol: 0.026, amp: 0.03, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202040002', name: '9×19 Pst', short: '9×19mm · 钢芯弹', cat: 'ammo', src: 'joel', base: 360, vol: 0.026, amp: 0.03, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202040004', name: '9×19 AP6.3', short: '9×19mm · 通用弹', cat: 'ammo', src: 'joel', base: 450, vol: 0.026, amp: 0.03, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202040005', name: '9×19 达姆', short: '9×19mm · 通用弹', cat: 'ammo', src: 'joel', base: 450, vol: 0.026, amp: 0.03, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202040098', name: '9×19 M882', short: '9×19mm · 穿甲弹', cat: 'ammo', src: 'joel', base: 765, vol: 0.026, amp: 0.03, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202040099', name: '9×19 M39', short: '9×19mm · 通用弹', cat: 'ammo', src: 'joel', base: 450, vol: 0.026, amp: 0.03, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202050001', name: '12×70 RIP独头', short: '12×70mm · 独头弹', cat: 'ammo', src: 'deke', base: 275, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050002', name: '12×70 7型鹿弹', short: '12×70mm · 鹿弹', cat: 'ammo', src: 'deke', base: 250, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050003', name: '12×70 Led独头', short: '12×70mm · 独头弹', cat: 'ammo', src: 'deke', base: 275, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050004', name: '12×70 灰熊独头', short: '12×70mm · 独头弹', cat: 'ammo', src: 'deke', base: 275, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050005', name: '12×70 GT独头', short: '12×70mm · 独头弹', cat: 'ammo', src: 'deke', base: 275, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050006', name: '12×70 穿甲独头', short: '12×70mm · 穿甲弹', cat: 'ammo', src: 'deke', base: 425, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050007', name: '12×70 8型鹿弹', short: '12×70mm · 鹿弹', cat: 'ammo', src: 'deke', base: 250, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050008', name: '12×70 5型鹿弹', short: '12×70mm · 鹿弹', cat: 'ammo', src: 'deke', base: 250, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050009', name: '12×70 飞镖鹿弹', short: '12×70mm · 鹿弹', cat: 'ammo', src: 'deke', base: 250, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050010', name: '12×70 双头弹', short: '12×70mm · 通用弹', cat: 'ammo', src: 'deke', base: 250, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202050011', name: '12×70 龙息弹', short: '12×70mm · 燃烧弹', cat: 'ammo', src: 'deke', base: 325, vol: 0.03, amp: 0.04, slope: 0.02, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202060002', name: '7.62×51 M62', short: '7.62×51mm · 通用弹', cat: 'ammo', src: 'randall', base: 2200, vol: 0.04, amp: 0.052, slope: 0.06, ratio: 0.9, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202060004', name: '7.62×51 UN', short: '7.62×51mm · 通用弹', cat: 'ammo', src: 'randall', base: 2200, vol: 0.04, amp: 0.052, slope: 0.06, ratio: 0.9, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202060005', name: '7.62×51 BPZ', short: '7.62×51mm · 通用弹', cat: 'ammo', src: 'randall', base: 2200, vol: 0.04, amp: 0.052, slope: 0.06, ratio: 0.9, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202080001', name: '5.7×28 R37.F', short: '5.7×28mm · 通用弹', cat: 'ammo', src: 'thomas', base: 500, vol: 0.028, amp: 0.034, slope: 0.01, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202080002', name: '5.7×28 SS197', short: '5.7×28mm · 狩猎弹', cat: 'ammo', src: 'thomas', base: 350, vol: 0.028, amp: 0.034, slope: 0.01, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202080003', name: '5.7×28 SS190', short: '5.7×28mm · 通用弹', cat: 'ammo', src: 'thomas', base: 500, vol: 0.028, amp: 0.034, slope: 0.01, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202080004', name: '5.7×28 R37X', short: '5.7×28mm · 通用弹', cat: 'ammo', src: 'thomas', base: 500, vol: 0.028, amp: 0.034, slope: 0.01, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202080005', name: '5.7×28 L191', short: '5.7×28mm · 通用弹', cat: 'ammo', src: 'thomas', base: 500, vol: 0.028, amp: 0.034, slope: 0.01, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202080006', name: '5.7×28 SS198', short: '5.7×28mm · 通用弹', cat: 'ammo', src: 'thomas', base: 500, vol: 0.028, amp: 0.034, slope: 0.01, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202090001', name: '9×39 SP5', short: '9×39mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 1280, vol: 0.038, amp: 0.05, slope: 0.06, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202090003', name: '9×39 7N12', short: '9×39mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 1280, vol: 0.038, amp: 0.05, slope: 0.06, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202090004', name: '9×39 7N9', short: '9×39mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 1280, vol: 0.038, amp: 0.05, slope: 0.06, ratio: 0.88, unit: '发', tick: 1, qty: 120, qtyPresets: [60, 120, 300] },
    { id: 'ammo-k202100001', name: '5.45×39 HP', short: '5.45×39mm · 通用弹', cat: 'ammo', src: 'vlad', base: 900, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202100002', name: '5.45×39 PS', short: '5.45×39mm · 钢芯弹', cat: 'ammo', src: 'vlad', base: 720, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202100003', name: '5.45×39 BP', short: '5.45×39mm · 穿甲弹', cat: 'ammo', src: 'vlad', base: 1530, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202100006', name: '5.45×39 PRS', short: '5.45×39mm · 通用弹', cat: 'ammo', src: 'vlad', base: 900, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202100099', name: '5.45×39 7N22M', short: '5.45×39mm · 穿甲弹', cat: 'ammo', src: 'vlad', base: 1530, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202120001', name: '.44 JSP', short: '.44mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.036, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202120002', name: '.44 LFNP', short: '.44mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.036, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202120005', name: '.44 SJHP', short: '.44mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.036, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202130002', name: '.45 FMJ', short: '.45mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.035, slope: -0.01, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202130003', name: '.45 HS', short: '.45mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.035, slope: -0.01, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202130098', name: '.45 APWC', short: '.45mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.035, slope: -0.01, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202130099', name: '.45 ARM', short: '.45mm · 通用弹', cat: 'ammo', src: 'joel', base: 600, vol: 0.028, amp: 0.035, slope: -0.01, ratio: 0.9, unit: '发', tick: 1, qty: 180, qtyPresets: [60, 180, 300] },
    { id: 'ammo-k202140002', name: '7.62×25 LRN', short: '7.62×25mm · 狩猎弹', cat: 'ammo', src: 'deke', base: 245, vol: 0.026, amp: 0.032, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202140003', name: '7.62×25 AKBS', short: '7.62×25mm · 狩猎弹', cat: 'ammo', src: 'deke', base: 245, vol: 0.026, amp: 0.032, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202140004', name: '7.62×25 Pst', short: '7.62×25mm · 钢芯弹', cat: 'ammo', src: 'deke', base: 280, vol: 0.026, amp: 0.032, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202140005', name: '7.62×25 PT', short: '7.62×25mm · 通用弹', cat: 'ammo', src: 'deke', base: 350, vol: 0.026, amp: 0.032, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202140099', name: '7.62×25 PS', short: '7.62×25mm · 通用弹', cat: 'ammo', src: 'deke', base: 350, vol: 0.026, amp: 0.032, slope: 0.0, ratio: 0.9, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202150002', name: '.338 FMJ', short: '.338mm · 通用弹', cat: 'ammo', src: 'market', base: 9000, vol: 0.058, amp: 0.08, slope: 0.16, unit: '发', tick: 10, qty: 20, qtyPresets: [10, 20, 50] },
    { id: 'ammo-k202150004', name: '.338 UPZ', short: '.338mm · 通用弹', cat: 'ammo', src: 'market', base: 9000, vol: 0.058, amp: 0.08, slope: 0.16, unit: '发', tick: 10, qty: 20, qtyPresets: [10, 20, 50] },
    { id: 'ammo-k202170001', name: '5.8×42 DVC12', short: '5.8×42mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1200, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202170002', name: '5.8×42 DBP87', short: '5.8×42mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1200, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },
    { id: 'ammo-k202170003', name: '5.8×42 DVP88', short: '5.8×42mm · 通用弹', cat: 'ammo', src: 'vlad', base: 1200, vol: 0.03, amp: 0.038, slope: 0.02, ratio: 0.89, unit: '发', tick: 1, qty: 240, qtyPresets: [120, 240, 600] },

    // ---------- 枪械 ----------
    { id: 'gun-h416', name: 'H416 突击步枪', short: '5.56×45mm · 高射速突击步枪', cat: 'gun', src: 'market', base: 148000, vol: 0.032, amp: 0.045, slope: 0.08, unit: '把', tick: 50, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-m4a1', name: 'M4A1 突击步枪', short: '5.56×45mm · 模块化突击步枪', cat: 'gun', src: 'thomas', base: 68500, vol: 0.026, amp: 0.040, slope: 0.03, ratio: 0.94, unit: '把', tick: 10, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-mp5', name: 'MP5 冲锋枪', short: '9×19mm · 经典冲锋枪', cat: 'gun', src: 'joel', base: 26800, vol: 0.022, amp: 0.030, slope: 0.00, ratio: 0.92, unit: '把', tick: 10, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-aug', name: 'AUG 突击步枪', short: '5.56×45mm · 无托突击步枪', cat: 'gun', src: 'thomas', base: 92000, vol: 0.028, amp: 0.040, slope: 0.04, ratio: 0.93, unit: '把', tick: 50, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-ak74n', name: 'AK74N 突击步枪', short: '5.45×39mm · 突击步枪', cat: 'gun', src: 'vlad', base: 27800, vol: 0.024, amp: 0.035, slope: -0.01, ratio: 0.90, unit: '把', tick: 10, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-akm', name: 'AKM 突击步枪', short: '7.62×39mm · 突击步枪', cat: 'gun', src: 'vlad', base: 34600, vol: 0.025, amp: 0.035, slope: 0.01, ratio: 0.90, unit: '把', tick: 10, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-vss', name: 'VSS 射手步枪', short: '9×39mm · 消音射手步枪', cat: 'gun', src: 'vlad', base: 61500, vol: 0.028, amp: 0.040, slope: 0.05, ratio: 0.92, unit: '把', tick: 10, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-fal', name: 'FAL 突击步枪', short: '7.62×51mm · 战斗步枪', cat: 'gun', src: 'randall', base: 86000, vol: 0.028, amp: 0.040, slope: 0.04, ratio: 0.93, unit: '把', tick: 50, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-p90', name: 'P90 冲锋枪', short: '5.7×28mm · 高射速冲锋枪', cat: 'gun', src: 'randall', base: 128000, vol: 0.030, amp: 0.045, slope: 0.06, ratio: 0.92, unit: '把', tick: 50, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-ax50', name: 'SJ16 狙击步枪', short: '.338 LM · 栓动狙击步枪', cat: 'gun', src: 'randall', base: 196000, vol: 0.034, amp: 0.050, slope: 0.07, ratio: 0.92, unit: '把', tick: 100, qty: 1, qtyPresets: [1, 2, 3] },
    { id: 'gun-m110', name: 'M110 射手步枪', short: '7.62×51mm · 精确射手步枪', cat: 'gun', src: 'market', base: 94500, vol: 0.030, amp: 0.040, slope: 0.03, unit: '把', tick: 50, qty: 1, qtyPresets: [1, 2, 3] },

    // ---------- 装备 ----------
    { id: 'gear-sh12', name: 'SH12 军用头盔', short: '3级头盔 · 内置拾音降噪', cat: 'gear', src: 'deke', base: 15800, vol: 0.026, amp: 0.035, slope: 0.01, ratio: 0.90, unit: '件', tick: 10, qty: 1 },
    { id: 'gear-6bnt', name: '6BNT 重型头盔', short: '5级头盔 · 重型防弹', cat: 'gear', src: 'vlad', base: 76500, vol: 0.032, amp: 0.045, slope: 0.06, ratio: 0.90, unit: '件', tick: 50, qty: 1 },
    { id: 'gear-as200', name: 'AS200 重型头盔', short: '6级头盔 · 全防护面罩', cat: 'gear', src: 'thomas', base: 118000, vol: 0.032, amp: 0.045, slope: 0.05, ratio: 0.92, unit: '件', tick: 50, qty: 1 },
    { id: 'gear-6b43', name: '6B45 重装防弹衣', short: '6级防弹衣 · 重型护甲', cat: 'gear', src: 'vlad', base: 285000, vol: 0.036, amp: 0.050, slope: 0.07, ratio: 0.90, unit: '件', tick: 100, qty: 1 },
    { id: 'gear-bt101', name: 'BT101 防弹衣', short: '6级防弹衣 · 复合陶瓷', cat: 'gear', src: 'randall', base: 238000, vol: 0.034, amp: 0.045, slope: 0.04, ratio: 0.92, unit: '件', tick: 100, qty: 1 },
    { id: 'gear-6b13', name: '6B13 防弹衣', short: '4级防弹衣 · 经典款', cat: 'gear', src: 'deke', base: 74000, vol: 0.026, amp: 0.035, slope: 0.01, ratio: 0.90, unit: '件', tick: 50, qty: 1 },
    { id: 'gear-ind401', name: 'IND401 防弹衣', short: '4级防弹衣 · 战损版', cat: 'gear', src: 'market', base: 56000, vol: 0.032, amp: 0.045, slope: -0.02, unit: '件', tick: 50, qty: 1 },
    { id: 'gear-kn', name: 'KN 制式防弹衣', short: '3级防弹衣 · 轻量化', cat: 'gear', src: 'deke', base: 32000, vol: 0.024, amp: 0.030, slope: 0.00, ratio: 0.90, unit: '件', tick: 10, qty: 1 },
    { id: 'gear-xa4', name: 'XA4 战术背包', short: '30格容量 · 战术背包', cat: 'gear', src: 'deke', base: 42000, vol: 0.028, amp: 0.040, slope: 0.03, ratio: 0.90, unit: '件', tick: 10, qty: 1 },
    { id: 'gear-fa', name: 'FA 多功能胸挂', short: '20格容量 · 战术弹挂', cat: 'gear', src: 'market', base: 36000, vol: 0.030, amp: 0.040, slope: 0.02, unit: '件', tick: 10, qty: 1 },
    { id: 'gear-bh', name: 'BH 步兵胸挂', short: '12格容量 · 步兵胸挂', cat: 'gear', src: 'deke', base: 9800, vol: 0.024, amp: 0.030, slope: 0.00, ratio: 0.92, unit: '件', tick: 5, qty: 1 },

    // ---------- 医疗 ----------
    { id: 'med-100d', name: '100D 战地医疗包', short: '重型战地医疗包 · 1200耐久', cat: 'med', src: 'evita', base: 9800, vol: 0.024, amp: 0.030, slope: 0.02, ratio: 0.90, unit: '包', tick: 5, qty: 2 },
    { id: 'med-sto', name: 'STO 急救套装', short: '战术急救套装 · 快速止血', cat: 'med', src: 'evita', base: 13800, vol: 0.026, amp: 0.035, slope: 0.03, ratio: 0.90, unit: '套', tick: 5, qty: 1 },
    { id: 'med-surg', name: '标准军用手术包', short: '野外手术包 · 4次使用', cat: 'med', src: 'evita', base: 6200, vol: 0.022, amp: 0.030, slope: 0.00, ratio: 0.91, unit: '包', tick: 5, qty: 2 },
    { id: 'med-tmk', name: 'TMK 军用手术包', short: '高级手术包 · 6次使用', cat: 'med', src: 'evita', base: 15800, vol: 0.028, amp: 0.040, slope: 0.05, ratio: 0.90, unit: '包', tick: 5, qty: 1 },
    { id: 'med-pain', name: '特效止痛药', short: '强效镇痛 · 8次使用', cat: 'med', src: 'evita', base: 3600, vol: 0.024, amp: 0.035, slope: 0.01, ratio: 0.92, unit: '盒', tick: 5, qty: 2 },
    { id: 'med-regen', name: '再生注射剂', short: '短时回复 · 战术注射剂', cat: 'med', src: 'evita', base: 14500, vol: 0.032, amp: 0.045, slope: 0.04, ratio: 0.90, unit: '支', tick: 10, qty: 1 },

    // ---------- 配件 ----------
    { id: 'mod-scope4', name: '四倍率准镜', short: '1×/4× 可变倍瞄准镜', cat: 'mod', src: 'thomas', base: 9800, vol: 0.026, amp: 0.035, slope: 0.02, ratio: 0.90, unit: '个', tick: 10, qty: 1 },
    { id: 'mod-laser', name: '蓝点镭指', short: '可见激光 · 战术镭指', cat: 'mod', src: 'joel', base: 3200, vol: 0.028, amp: 0.035, slope: -0.01, ratio: 0.90, unit: '个', tick: 5, qty: 1 },
    { id: 'mod-supp', name: '46 多口径消音器', short: '9mm–5.56mm · 混合多口径枪口', cat: 'mod', src: 'market', base: 12600, vol: 0.030, amp: 0.040, slope: 0.03, unit: '个', tick: 10, qty: 1 },
    { id: 'mod-stock', name: '专业伸缩枪托', short: 'AR 平台模块化枪托', cat: 'mod', src: 'joel', base: 4200, vol: 0.022, amp: 0.030, slope: 0.00, ratio: 0.90, unit: '个', tick: 5, qty: 1 },
    { id: 'mod-grip', name: '三角稳定前握把', short: '三角握把 · 后坐控制', cat: 'mod', src: 'market', base: 5800, vol: 0.028, amp: 0.035, slope: 0.02, unit: '个', tick: 5, qty: 1 },
    { id: 'mod-mag', name: 'AR 60发聚合弹鼓', short: '5.56×45mm · 60发聚合弹鼓', cat: 'mod', src: 'market', base: 16500, vol: 0.034, amp: 0.045, slope: 0.05, unit: '个', tick: 10, qty: 1 }
  ];

  /* =========================================================
     2. 常量
     ========================================================= */
  const TICK_MS = 15000;
  const STEP_MS = 15 * 60 * 1000;
  const DAY_MS = 86400000;
  const HIST_STEPS = 30 * 96;            // 30 天，每 15 分钟一个点
  const IDX_24H = HIST_STEPS - 1 - 96;   // 24 小时前
  const IDX_7D = HIST_STEPS - 1 - 672;   // 7 天前
  const TAU = Math.PI * 2;
  const WATCH_KEY = 'kamona_watchlist_v1';
  const DEFAULT_WATCH = ['ammo-m995', 'gun-h416', 'gear-6b43', 'med-100d'];
  const LIVE_SIGMA = { ammo: 0.0018, gun: 0.0010, gear: 0.0013, med: 0.0012, mod: 0.0013 };

  const RANGE_CONFIG = {
    '24h': { label: '近 24 小时', spanMs: DAY_MS },
    '7d': { label: '近 7 天', spanMs: 7 * DAY_MS },
    '30d': { label: '近 30 天', spanMs: 30 * DAY_MS }
  };

  const SORT_OPTIONS = [
    { value: 'default', label: '默认排序' },
    { value: 'change_desc', label: '24H 涨幅从高到低' },
    { value: 'change_asc', label: '24H 涨幅从低到高' },
    { value: 'price_desc', label: '价格从高到低' },
    { value: 'price_asc', label: '价格从低到高' },
    { value: 'tick_desc', label: '15秒涨幅从高到低' },
    { value: 'tick_asc', label: '15秒涨幅从低到高' },
    { value: 'name_asc', label: '名称 A → Z' }
  ];

  const state = {
    selectedId: 'ammo-m995',
    range: '24h',
    watchlist: [],
    query: '',
    searchOpen: false,
    searchIndex: -1,
    filters: { cat: 'all', source: 'all', sort: 'default', watchOnly: false },
    page: 1,
    seq: 0,
    refreshCount: 0,
    tick: 0,
    lastUpdatedAt: 0,
    nextRefreshAt: 0,
    flashUntil: {},
    tickerOrder: '',
    chartGeom: null,
    lastProjection: null,
    live: {
      mode: 'demo',
      endpoint: false,
      endpointTried: false,
      mappedCount: 0,
      freshCount: 0,
      unavailable: [],
      payloadStamp: '',
      sourceUpdatedAt: null,
      lastSyncAt: 0,
      lastError: null,
      fetching: false,
      pollIntervalMs: 30000,
      stale: false
    },
    _lastSec: -1,
    _lastPageSize: 8
  };

  let ITEMS = [];
  const ITEM_MAP = new Map();
  let els = {};
  let toastTimer = 0;
  let navRaf = 0;
  let resizeTimer = 0;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     3. 工具函数
     ========================================================= */
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const pad2 = n => String(n).padStart(2, '0');

  function mean(arr) {
    if (!arr.length) return 0;
    let s = 0;
    for (let i = 0; i < arr.length; i++) s += arr[i];
    return s / arr.length;
  }

  function stdDev(arr) {
    if (arr.length < 2) return 0;
    const m = mean(arr);
    let s = 0;
    for (let i = 0; i < arr.length; i++) { const d = arr[i] - m; s += d * d; }
    return Math.sqrt(s / (arr.length - 1));
  }

  function roundTo(value, step) {
    return Math.max(step, Math.round(value / step) * step);
  }

  function hash32(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
    h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
    h ^= h >>> 16;
    return h >>> 0;
  }

  function unitRand(str) {
    return (hash32(str) + 0.5) / 4294967296;
  }

  function gaussianUnit(str) {
    const u1 = Math.max(unitRand(str + '|u1'), 1e-9);
    const u2 = unitRand(str + '|u2');
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussianRng(rng) {
    const u1 = Math.max(rng(), 1e-9);
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2);
  }

  // ---- 数值格式 ----
  const nf0 = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 });

  function fmtNum(v) {
    if (v == null || !isFinite(v)) return '--';
    return nf0.format(Math.round(v));
  }

  function fmtSignedPct(v, digits = 2) {
    if (v == null || !isFinite(v)) return '--';
    const pct = v * 100;
    if (Math.abs(pct) < 0.005) return (0).toFixed(digits) + '%';
    return (pct > 0 ? '+' : '') + pct.toFixed(digits) + '%';
  }

  function fmtSignedPctCapped(v, digits = 2, capPct = 999.99) {
    if (v == null || !isFinite(v)) return '--';
    const pct = v * 100;
    if (pct > capPct) return `> +${capPct.toFixed(0)}%`;
    if (pct < -capPct) return `< -${capPct.toFixed(0)}%`;
    return fmtSignedPct(v, digits);
  }

  function pctClass(v) {
    if (v == null || !isFinite(v) || Math.abs(v) < 0.00005) return 'flat';
    return v > 0 ? 'up' : 'down';
  }

  function tri(v) {
    if (v == null || !isFinite(v) || Math.abs(v) < 0.00005) return '•';
    return v > 0 ? '▲' : '▼';
  }

  function fmtCompact(v) {
    const a = Math.abs(v);
    if (a >= 1e12) return (v / 1e12).toFixed(2) + ' 万亿';
    if (a >= 1e8) return (v / 1e8).toFixed(2) + ' 亿';
    if (a >= 1e4) return (v / 1e4).toFixed(2) + ' 万';
    return fmtNum(v);
  }

  function splitAmount(v) {
    const a = Math.abs(v);
    if (a >= 1e12) return { num: (a / 1e12).toFixed(2), unit: '万亿' };
    if (a >= 1e8) return { num: (a / 1e8).toFixed(2), unit: '亿' };
    if (a >= 1e4) return { num: (a / 1e4).toFixed(2), unit: '万' };
    return { num: fmtNum(a), unit: '' };
  }

  function fmtAxis(v) {
    const a = Math.abs(v);
    if (a >= 1e8) return (v / 1e8).toFixed(2).replace(/\.?0+$/, '') + '亿';
    if (a >= 1e4) {
      const s = (v / 1e4).toFixed(1);
      return s.replace(/\.0$/, '') + '万';
    }
    return fmtNum(v);
  }

  function fmtTime(ts) {
    const d = new Date(ts);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }

  function fmtDate(ts, withTime = true) {
    const d = new Date(ts);
    const base = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
    return withTime ? `${base} ${pad2(d.getHours())}:${pad2(d.getMinutes())}` : base;
  }

  function fmtXLabel(ts, useTime) {
    const d = new Date(ts);
    if (useTime) return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    return `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
  }

  function fmtHorizon(value, days) {
    if (value <= 1e-9) return '0';
    if (days <= 3) {
      const h = Math.round(value * 24);
      return `${Math.max(1, h)}h`;
    }
    if (Math.abs(value - Math.round(value)) < 0.06) return `${Math.round(value)}天`;
    return `${value.toFixed(1)}天`;
  }

  // ---- DOM ----
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function icon(name, cls = '') {
    return `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"></use></svg>`;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function highlightText(text, tokens) {
    const safe = esc(text);
    if (!tokens || !tokens.length) return safe;
    const pattern = tokens
      .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .filter(Boolean)
      .join('|');
    if (!pattern) return safe;
    try {
      return safe.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>');
    } catch (err) {
      return safe;
    }
  }

  function scrollToEl(el, offset = 86) {
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  function showToast(message, iconName = 'i-info') {
    if (!els.toastWrap) return;
    els.toastWrap.innerHTML = `<div class="toast">${icon(iconName)}<span>${esc(message)}</span></div>`;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      const node = els.toastWrap.querySelector('.toast');
      if (!node) return;
      node.classList.add('is-leaving');
      window.setTimeout(() => { if (node.parentNode) node.remove(); }, 220);
    }, 2100);
  }

  // ---- 本地存储 ----
  function loadWatchlist() {
    try {
      const raw = localStorage.getItem(WATCH_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          const valid = arr.filter(id => ITEM_MAP.has(id));
          if (valid.length || arr.length === 0) return Array.from(new Set(valid));
        }
      }
    } catch (err) { /* ignore */ }
    return DEFAULT_WATCH.filter(id => ITEM_MAP.has(id));
  }

  function saveWatchlist() {
    try { localStorage.setItem(WATCH_KEY, JSON.stringify(state.watchlist)); } catch (err) { /* ignore */ }
  }

  const isWatched = id => state.watchlist.indexOf(id) >= 0;

  /* =========================================================
     4. 行情引擎
     ========================================================= */
  const marketRelCache = new Map();

  function getMarketRel(dayBucket) {
    if (marketRelCache.has(dayBucket)) return marketRelCache.get(dayBucket);
    const N = HIST_STEPS;
    const rng = mulberry32(hash32('KAMONA|MKT|' + dayBucket));
    const phi = 0.985;
    const shift = Math.sqrt(1 - phi * phi);
    const sigma = 0.012 * 0.7 * shift;
    const phase = unitRand('mkt-phase|' + dayBucket) * TAU;
    let x = gaussianRng(rng) * 0.0084;
    const arr = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const fair = 0.012 * Math.sin(TAU * 1.35 * t + phase) + 0.006 * Math.sin(TAU * 2.7 * t + phase * 0.6);
      x = phi * x + sigma * gaussianRng(rng);
      arr[i] = fair + x;
    }
    const end = arr[N - 1];
    for (let i = 0; i < N; i++) arr[i] -= end;
    if (marketRelCache.size > 3) marketRelCache.clear();
    marketRelCache.set(dayBucket, arr);
    return arr;
  }

  function buildRelPath(item, dayBucket, marketRel) {
    const N = HIST_STEPS;
    const rng = mulberry32(hash32(item.id + '|path|' + dayBucket));
    const phi = 0.985;
    const shift = Math.sqrt(1 - phi * phi);
    const sigma = item.vol * 0.62 * shift;
    const phase = unitRand(item.id + '|phase') * TAU;
    const cycles = 1.15 + unitRand(item.id + '|cycles') * 1.6;
    const beta = 0.34 + unitRand(item.id + '|beta') * 0.22;
    let x = gaussianRng(rng) * item.vol * 0.62;
    const rel = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const fair = item.amp * Math.sin(TAU * cycles * t + phase)
        + item.slope * (t - 0.5)
        + item.amp * 0.35 * Math.sin(TAU * cycles * 2.1 * t + phase * 1.7);
      x = phi * x + sigma * gaussianRng(rng);
      rel[i] = fair + x + beta * marketRel[i];
    }
    const end = rel[N - 1];
    for (let i = 0; i < N; i++) rel[i] -= end;
    return rel;
  }

  function computeTarget(item, nowMs, tick, seq) {
    const days = nowMs / DAY_MS;
    const season = 0.055 * Math.sin(TAU * days / 43 + item.lvlP1)
      + 0.028 * Math.sin(TAU * days / 11 + item.lvlP2);
    const z = gaussianUnit(item.id + '|live|' + tick + '|' + seq);
    return roundTo(item.base * Math.exp(season + item.liveSigma * z), item.tick);
  }

  function computeDerived(item) {
    if (item.real) {
      // 真实采样物品的涨跌幅与波动由 computeRealStats 基于采样历史计算，这里只更新联系人折溢价
      item.discount = item.contactPrice != null ? 1 - item.contactPrice / item.price : null;
      return;
    }
    item.change24h = item.hist[IDX_24H] ? item.price / item.hist[IDX_24H] - 1 : 0;
    item.change7d = item.hist[IDX_7D] ? item.price / item.hist[IDX_7D] - 1 : 0;
    item.change30d = item.price / item.hist[0] - 1;
    item.discount = item.contactPrice != null ? 1 - item.contactPrice / item.price : null;
  }

  function initMarket(now) {
    const nowMs = now.getTime();
    const tick = Math.floor(nowMs / TICK_MS);
    const dayBucket = Math.floor(nowMs / DAY_MS);
    state.tick = tick;
    state.lastUpdatedAt = nowMs;

    ITEM_MAP.clear();
    ITEMS = RAW_ITEMS.map(raw => {
      const cat = CATEGORIES[raw.cat];
      const src = SOURCES[raw.src];
      const item = Object.assign({}, raw, {
        catLabel: cat.label, catIcon: cat.icon, catCls: cat.cls,
        srcLabel: src.label, srcShort: src.short, srcType: src.type,
        liveSigma: LIVE_SIGMA[raw.cat] || 0.0012,
        baseVol: raw.vol,
        qty: raw.qty || 1,
        qtyPresets: raw.qtyPresets ? raw.qtyPresets.slice() : (raw.cat === 'gun' ? [1, 2, 3] : [1, 2, 5]),
        contactFactor: raw.ratio ? raw.ratio + 0.075 : null,
        contactPrice: raw.ratio ? roundTo(raw.base * (raw.ratio + 0.075), raw.tick) : null,
        lvlP1: unitRand(raw.id + '|lvl1') * TAU,
        lvlP2: unitRand(raw.id + '|lvl2') * TAU,
        _hay: ''
      });
      item._hay = (item.name + ' ' + item.short + ' ' + item.catLabel + ' ' + item.srcLabel + ' ' + item.srcShort + ' ' + item.unit + ' ' + item.id).toLowerCase();
      ITEM_MAP.set(item.id, item);
      return item;
    });

    const marketRel = getMarketRel(dayBucket);

    for (const item of ITEMS) {
      const rel = buildRelPath(item, dayBucket, marketRel);
      const target = computeTarget(item, nowMs, tick, 0);
      const hist = new Float64Array(HIST_STEPS);
      for (let i = 0; i < HIST_STEPS; i++) hist[i] = roundTo(target * Math.exp(rel[i]), item.tick);
      hist[HIST_STEPS - 1] = target;
      item.hist = hist;
      item.price = target;
      const prev = computeTarget(item, nowMs - TICK_MS, tick - 1, -1);
      item.tickDelta = target - prev;
      item.tickPct = prev > 0 ? target / prev - 1 : 0;
      computeDerived(item);

      const rets = [];
      for (let i = IDX_24H - 96 * 14; i + 96 <= HIST_STEPS - 1; i += 96) {
        const a = hist[i], b = hist[i + 96];
        if (a > 0 && b > 0) rets.push(Math.log(b / a));
      }
      const sd = stdDev(rets);
      item.volDaily = clamp(sd || item.baseVol * 0.72, item.baseVol * 0.5, item.baseVol * 1.15);

      let sum = 0, count = 0;
      for (let i = 0; i < HIST_STEPS; i += 24) { sum += hist[i]; count++; }
      item.avg30 = sum / count;
    }
  }

  /* =========================================================
     4b. KamonaStats 真实采样数据接入（按映射清单）
     ========================================================= */
  function normalizeRealSeries(history, price, sampleMs) {
    const pts = [];
    if (Array.isArray(history)) {
      for (const raw of history) {
        const t = Number(raw && raw.t);
        const p = Number(raw && raw.p);
        if (Number.isFinite(t) && Number.isFinite(p) && p > 0) pts.push({ t, p });
      }
    }
    pts.sort((a, b) => a.t - b.t);
    const out = [];
    for (const pt of pts) {
      if (out.length && Math.abs(out[out.length - 1].t - pt.t) < 10 * 60 * 1000) out[out.length - 1] = pt;
      else out.push(pt);
    }
    const endT = Number.isFinite(sampleMs) ? sampleMs : Date.now();
    if (!out.length) {
      return [{ t: endT - 30 * 60 * 1000, p: price }, { t: endT, p: price }];
    }
    const last = out[out.length - 1];
    if (endT >= last.t) {
      if (endT - last.t < 10 * 60 * 1000) { last.t = Math.max(last.t, endT); last.p = price; }
      else out.push({ t: endT, p: price });
    } else {
      last.p = price;
    }
    if (out.length === 1) out.unshift({ t: out[0].t - 30 * 60 * 1000, p: out[0].p });
    return out;
  }

  function computeRealStats(item) {
    const s = item.realSeries;
    if (!s || !s.length) return;
    const p = item.price;
    const tEnd = Math.max(s[s.length - 1].t, item.sampledAt || 0);
    const atOrBefore = target => {
      let ref = s[0];
      for (let i = 0; i < s.length; i++) {
        if (s[i].t <= target + 10 * 60 * 1000) ref = s[i];
        else break;
      }
      return ref;
    };
    const first = s[0];
    item.historyDays = Math.max(0, (tEnd - first.t) / DAY_MS);

    const p24 = atOrBefore(tEnd - DAY_MS);
    const p7 = atOrBefore(tEnd - 7 * DAY_MS);
    const p30 = atOrBefore(tEnd - 30 * DAY_MS);
    item.change24h = p24.p > 0 ? p / p24.p - 1 : 0;
    item.change7d = p7.p > 0 ? p / p7.p - 1 : item.change24h;
    item.change30d = p30.p > 0 ? p / p30.p - 1 : item.change7d;

    let sum = 0, hi = -Infinity, lo = Infinity;
    for (const pt of s) { sum += pt.p; if (pt.p > hi) hi = pt.p; if (pt.p < lo) lo = pt.p; }
    item.avg30 = sum / s.length;
    item.hi30 = Math.max(hi, p);
    item.lo30 = Math.min(lo, p);

    // 用 2 小时采样收益估算日波动，降低 30 分钟挂单噪音；单日预测上限 6%，避免外推失真
    const step = Math.min(4, Math.max(1, Math.floor(s.length / 6)));
    const rets = [];
    for (let i = step; i < s.length; i++) {
      const dtDays = (s[i].t - s[i - step].t) / DAY_MS;
      const a = s[i - step].p, b = s[i].p;
      if (dtDays > 0.05 && dtDays < 0.6 && a > 0 && b > 0) rets.push(Math.log(b / a) / Math.sqrt(dtDays));
    }
    let vd;
    if (rets.length >= 3) vd = stdDev(rets);
    else {
      const ref = atOrBefore(tEnd - DAY_MS);
      vd = Math.abs(Math.log(p / Math.max(ref.p, 0.0001))) / Math.sqrt(Math.max(item.historyDays, 0.05));
    }
    item.volDaily = clamp(vd || 0.03, 0.006, 0.06);
  }

  function applyLivePayload(payload, opts = {}) {
    if (!payload || typeof payload !== 'object' || !payload.items) return { fresh: 0, changed: 0 };
    const initial = !!opts.initial;
    const now = Date.now();
    let fresh = 0, changed = 0;

    for (const id of Object.keys(payload.items)) {
      const rec = payload.items[id];
      const item = ITEM_MAP.get(id);
      if (!item || !rec || !(Number(rec.price) > 0)) continue;
      if (rec.status && rec.status !== 'fresh') continue;

      const wasReal = !!item.real;
      const prevPrice = item.price;
      const sampleMs = rec.sampledAt ? Date.parse(rec.sampledAt) : now;

      item.real = true;
      item.kamonaId = rec.kamonaId || null;
      item.kamonaName = rec.kamonaName || '';
      item.match = rec.match || 'exact';
      item.kamonaNote = rec.note || '';
      item.uses = rec.uses != null ? rec.uses : 0;
      item.price = Math.max(1, Math.round(Number(rec.price)));
      item.sampledAt = sampleMs;
      item.sampleStatus = rec.status || 'fresh';
      item.prices = Array.isArray(rec.prices) ? rec.prices.slice(0, 20) : [item.price];
      if (item.contactFactor != null) item.contactPrice = Math.max(1, Math.round(item.price * item.contactFactor));

      item.realSeries = normalizeRealSeries(rec.history, item.price, sampleMs);
      computeRealStats(item);
      computeDerived(item);
      if (rec.change24h != null && Number.isFinite(Number(rec.change24h))) item.change24h = Number(rec.change24h);
      item.change1h = (rec.change1h != null && Number.isFinite(Number(rec.change1h))) ? Number(rec.change1h) : null;

      if (!wasReal || initial) {
        item.tickDelta = 0;
        item.tickPct = 0;
        delete state.flashUntil[item.id];
      } else {
        const delta = item.price - prevPrice;
        if (delta !== 0) {
          item.tickDelta = delta;
          item.tickPct = prevPrice > 0 ? item.price / prevPrice - 1 : 0;
          state.flashUntil[item.id] = now + 1150;
          changed++;
        } else {
          item.tickDelta = 0;
          item.tickPct = 0;
          delete state.flashUntil[item.id];
        }
      }
      fresh++;
    }

    state.live.mode = opts.mode || state.live.mode;
    state.live.mappedCount = Number(payload.mappedCount) || state.live.mappedCount || fresh;
    state.live.freshCount = fresh;
    state.live.unavailable = Array.isArray(payload.unavailable) ? payload.unavailable : [];
    state.live.payloadStamp = `${payload.generatedAt || ''}|${payload.fetchedAt || payload.latestSampleAt || ''}`;
    state.live.sourceUpdatedAt = payload.latestSampleAt || payload.fetchedAt || null;
    state.live.pollIntervalMs = Number(payload.pollIntervalMs) || state.live.pollIntervalMs || 30000;
    state.live.lastSyncAt = now;
    state.live.stale = !!payload.stale;
    return { fresh, changed };
  }

  async function fetchLivePayload() {
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 4500);
      const res = await fetch('/api/market?_=' + Date.now(), {
        cache: 'no-store', headers: { Accept: 'application/json' }, signal: ctrl.signal
      });
      window.clearTimeout(timer);
      if (!res.ok) return null;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return null;
      const data = await res.json();
      return (data && typeof data === 'object' && data.items) ? data : null;
    } catch (err) {
      return null;
    }
  }

  async function probeLiveEndpoint() {
    if (state.live.endpointTried) return;
    state.live.endpointTried = true;
    const payload = await fetchLivePayload();
    if (!payload) {
      // 首次探测失败（网络抖动等）：30 秒后重试，避免停留在快照模式
      state.live.endpointTried = false;
      window.setTimeout(() => {
        if (!state.live.endpoint) probeLiveEndpoint();
      }, 30000);
      renderLiveStatus();
      return;
    }
    state.live.endpoint = true;
    state.live.mode = 'live';
    applyLivePayload(payload, { mode: 'live' });
    refreshAllUI();
  }

  async function syncLiveMarket(trigger = 'auto') {
    const live = state.live;
    if (!live.endpoint || live.fetching) return;
    live.fetching = true;
    const payload = await fetchLivePayload();
    live.fetching = false;
    if (!payload) {
      live.lastError = '无法连接本地行情服务';
      renderLiveStatus();
      if (trigger === 'manual') showToast('同步失败，继续显示最近缓存', 'i-alert');
      return;
    }
    live.lastError = null;
    live.stale = !!payload.stale;
    const stamp = `${payload.generatedAt || ''}|${payload.fetchedAt || payload.latestSampleAt || ''}`;
    if (trigger !== 'manual' && stamp === live.payloadStamp) {
      live.lastSyncAt = Date.now();
      renderLiveStatus();
      return;
    }
    const res = applyLivePayload(payload, { mode: 'live' });
    refreshAllUI();
    if (trigger === 'manual') {
      showToast(res.changed > 0 ? `已同步 KamonaStats · ${res.changed} 件价格变化` : '已同步 KamonaStats 最新采样', 'i-check');
    }
  }

  function renderLiveStatus() {
    const live = state.live;
    const total = ITEMS.length;
    const realCount = ITEMS.filter(i => i.real).length;
    const mapped = live.mappedCount || realCount;
    const sourceLink = '<a href="https://kamonastats.com/market/items" target="_blank" rel="noopener noreferrer">KamonaStats</a>';
    let sampleNote = '';
    if (live.sourceUpdatedAt) {
      const sampleTs = Date.parse(live.sourceUpdatedAt);
      if (Number.isFinite(sampleTs)) sampleNote = `最近采样 ${fmtDate(sampleTs)}`;
    }
    let badge, modeText, sourceHtml, title;

    if (live.endpoint && live.mode === 'live') {
      badge = '非官方 · KamonaStats 实时采样';
      modeText = '每 15 秒自动刷新';
      const status = live.lastError ? ' · 同步重试中' : (live.stale ? ' · 缓存数据' : '');
      sourceHtml = `${icon('i-database')} 数据源：${sourceLink} 采样 · 实时 ${realCount}/${total} 件${status}`;
      title = `已映射 ${mapped} 件；当前 ${realCount} 件有实时采样，其余 ${total - realCount} 件暂无实时报价、使用演示行情。${sampleNote}`;
    } else if (realCount > 0) {
      badge = '非官方 · KamonaStats 采样快照';
      modeText = '快照模式 · 启动本地服务后实时';
      sourceHtml = `${icon('i-database')} 数据源：${sourceLink} 快照 · 实时 ${realCount}/${total} 件 · 启动本地服务后更新`;
      title = `已映射 ${mapped} 件；当前快照中 ${realCount} 件有实时采样，其余 ${total - realCount} 件暂无实时报价、使用演示行情。${sampleNote}。运行 node server.mjs 可启用 15 秒实时同步`;
    } else {
      badge = '非官方 · 演示行情';
      modeText = '每 15 秒自动刷新';
      sourceHtml = `${icon('i-database')} 数据源：模拟盘口（演示数据）`;
      title = '未载入 KamonaStats 采样数据，当前全部为演示行情';
    }

    if (els.dataBadge) els.dataBadge.textContent = badge;
    if (els.syncMode) els.syncMode.textContent = modeText;
    if (els.heroMappedCount) els.heroMappedCount.textContent = String(realCount);
    if (els.syncSource) {
      els.syncSource.innerHTML = sourceHtml;
      els.syncSource.title = title;
    }
  }

  function performRefresh(trigger, opts = {}) {
    const nowMs = Date.now();
    state.refreshCount += 1;
    state.seq = state.refreshCount;
    const tick = Math.floor(nowMs / TICK_MS);

    for (const item of ITEMS) {
      if (item.real) {
        // 真实采样物品只随 KamonaStats 数据变化；15 秒周期内没有新采样时保持 0 变动
        item.tickDelta = 0;
        item.tickPct = 0;
        delete state.flashUntil[item.id];
        continue;
      }
      const next = computeTarget(item, nowMs, tick, state.seq);
      const prev = item.price;
      item.tickDelta = next - prev;
      item.tickPct = prev > 0 ? next / prev - 1 : 0;
      if (next !== prev) state.flashUntil[item.id] = nowMs + 1120;
      else delete state.flashUntil[item.id];
      item.price = next;
      item.hist[HIST_STEPS - 1] = next;
      computeDerived(item);
    }

    state.tick = tick;
    state.lastUpdatedAt = nowMs;
    state.nextRefreshAt = nowMs + TICK_MS;
    refreshAllUI();

    if (state.live.endpoint) {
      syncLiveMarket(trigger === 'manual' ? 'manual' : 'auto').catch(() => {});
    }

    if (trigger === 'manual') {
      els.refreshBtn.classList.remove('is-spinning');
      void els.refreshBtn.offsetWidth;
      els.refreshBtn.classList.add('is-spinning');
      if (!opts.silent) {
        if (!state.live.endpoint && ITEMS.some(i => i.real)) showToast('当前为采样快照；运行 node server.mjs 后自动实时同步', 'i-info');
        else showToast(`行情已刷新 · 第 ${String(state.refreshCount + 1).padStart(3, '0')} 次`, 'i-refresh');
      }
    }
  }

  function refreshAllUI() {
    renderKpis();
    updateTicker();
    renderChart();
    renderWatchlist();
    renderTable();
    refreshEstimatorAfterMarket();
    renderAdvisor();
    updateSyncLabels();
    if (state.searchOpen) renderSearchPanel();
  }

  /* =========================================================
     5. 搜索
     ========================================================= */
  function queryTokens() {
    const q = state.query.trim().toLowerCase();
    return q ? q.split(/\s+/).filter(Boolean) : [];
  }

  function getSearchMatches(q, limit = 6) {
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    const qLower = q.toLowerCase();
    const scored = [];
    for (const item of ITEMS) {
      if (!tokens.every(t => item._hay.includes(t))) continue;
      const name = item.name.toLowerCase();
      const first = tokens[0];
      let score = 0;
      if (name === qLower) score += 100;
      else if (name.startsWith(first)) score += 60;
      else if (name.includes(first)) score += 45;
      if (item.short.toLowerCase().includes(first)) score += 16;
      if (item.srcLabel.toLowerCase().includes(first) || item.srcShort.includes(first)) score += 12;
      if (item.catLabel.includes(first)) score += 10;
      score += Math.min(Math.abs(item.change24h) * 160, 10);
      scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score || b.item.change24h - a.item.change24h);
    return scored.slice(0, limit).map(x => x.item);
  }

  function syncSearchControls() {
    const has = state.query.length > 0;
    els.searchBox.classList.toggle('has-value', has);
    els.searchClear.hidden = !has;
    els.searchInput.setAttribute('aria-expanded', String(state.searchOpen));
  }

  function closeSearch() {
    state.searchOpen = false;
    state.searchIndex = -1;
    if (els.searchPanel) {
      els.searchPanel.hidden = true;
      els.searchInput.setAttribute('aria-expanded', 'false');
      els.searchInput.removeAttribute('aria-activedescendant');
    }
  }

  function renderSearchPanel() {
    if (!state.searchOpen) { closeSearch(); return; }
    const input = els.searchInput;
    const panel = els.searchPanel;
    const raw = state.query;
    const q = raw.trim();

    if (!q) {
      const hot = ['M995', 'H416', '6B43', '医疗', '托马斯', '市场'];
      panel.innerHTML = `<div class="search-group-label">热门搜索</div><div class="search-suggest">${hot.map(t => `<button type="button" data-search-suggest="${t}">${t}</button>`).join('')}</div><div class="search-panel-foot"><span>支持物品名、口径、类别与联系人</span><span>Esc 关闭</span></div>`;
      panel.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      input.removeAttribute('aria-activedescendant');
      return;
    }

    const all = getSearchMatches(q, 200);
    const shown = all.slice(0, 6);
    if (!shown.length) {
      panel.innerHTML = `<div class="search-empty"><b>未找到 “${esc(q)}”</b>试试 M995、5.56、H416、医疗或联系人名称</div><div class="search-panel-foot"><span>搜索范围：${ITEMS.length} 种物品 · ${SOURCE_ORDER.length} 个来源</span><span>Esc 关闭</span></div>`;
      panel.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      input.removeAttribute('aria-activedescendant');
      state.searchIndex = -1;
      return;
    }

    if (state.searchIndex < 0 || state.searchIndex >= shown.length) state.searchIndex = 0;
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = shown.map((item, i) => `
      <button type="button" class="search-item ${i === state.searchIndex ? 'is-active' : ''}" role="option" id="search-opt-${i}" aria-selected="${i === state.searchIndex}" data-search-id="${item.id}">
        <span class="item-icon sm ${item.catCls}" aria-hidden="true">${icon(item.catIcon)}</span>
        <span class="search-item-text">
          <span class="search-item-name">${highlightText(item.name, tokens)}</span>
          <span class="search-item-sub">${item.catLabel} · ${highlightText(item.srcLabel, tokens)} · ${highlightText(item.short, tokens)}</span>
        </span>
        <span class="search-item-right">
          <span class="search-item-price">${fmtNum(item.price)}</span>
          <span class="search-item-pct ${pctClass(item.change24h)}">${fmtSignedPct(item.change24h)}</span>
        </span>
      </button>`).join('');

    panel.innerHTML = `<div class="search-group-label">物品 · 匹配 ${all.length} 件</div>${list}
      <button type="button" class="search-all" data-search-all><span>在行情表中查看全部匹配</span><span>${all.length} 件 · Enter ↵</span></button>
      <div class="search-panel-foot"><span>↑↓ 选择 · Enter 查看走势</span><span>Esc 关闭</span></div>`;
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-activedescendant', `search-opt-${state.searchIndex}`);
    if (document.activeElement === input) {
      const active = panel.querySelector('.search-item.is-active');
      if (active) active.scrollIntoView({ block: 'nearest' });
    }
  }

  function chooseSearchItem(id) {
    closeSearch();
    els.searchInput.blur();
    selectItem(id, { scroll: true, range: '24h' });
  }

  function viewAllSearchResults() {
    closeSearch();
    els.searchInput.blur();
    state.page = 1;
    renderTable();
    scrollToEl(els.marketSection, 84);
  }

  function clearSearch(focus) {
    state.query = '';
    els.searchInput.value = '';
    state.page = 1;
    state.searchIndex = -1;
    syncSearchControls();
    if (focus) {
      state.searchOpen = true;
      els.searchInput.focus();
      renderSearchPanel();
    } else {
      closeSearch();
    }
    renderTable();
  }

  function bindSearch() {
    els.searchInput.addEventListener('focus', () => {
      state.searchOpen = true;
      const matches = state.query.trim() ? getSearchMatches(state.query.trim(), 6) : [];
      state.searchIndex = matches.length ? 0 : -1;
      renderSearchPanel();
    });

    els.searchInput.addEventListener('input', () => {
      state.query = els.searchInput.value;
      state.searchIndex = 0;
      state.page = 1;
      state.searchOpen = true;
      syncSearchControls();
      renderSearchPanel();
      renderTable();
    });

    els.searchInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
        els.searchInput.blur();
        return;
      }
      if (!state.searchOpen) return;
      const q = state.query.trim();
      const matches = q ? getSearchMatches(q, 6) : [];
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!matches.length) return;
        e.preventDefault();
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        state.searchIndex = (state.searchIndex + dir + matches.length) % matches.length;
        renderSearchPanel();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (matches.length && state.searchIndex >= 0) {
          const pick = matches[Math.min(state.searchIndex, matches.length - 1)];
          if (pick) chooseSearchItem(pick.id);
        } else if (q) {
          viewAllSearchResults();
        }
      }
    });

    els.searchPanel.addEventListener('click', e => {
      const sug = e.target.closest('[data-search-suggest]');
      if (sug) {
        els.searchInput.value = sug.dataset.searchSuggest;
        state.query = els.searchInput.value;
        state.searchIndex = 0;
        state.page = 1;
        state.searchOpen = true;
        syncSearchControls();
        renderSearchPanel();
        renderTable();
        els.searchInput.focus();
        return;
      }
      const itemBtn = e.target.closest('[data-search-id]');
      if (itemBtn) { chooseSearchItem(itemBtn.dataset.searchId); return; }
      if (e.target.closest('[data-search-all]')) viewAllSearchResults();
    });

    els.searchClear.addEventListener('click', () => clearSearch(true));

    document.addEventListener('pointerdown', e => {
      if (state.searchOpen && els.searchBox && !els.searchBox.contains(e.target)) closeSearch();
    }, true);

    document.addEventListener('focusin', e => {
      if (state.searchOpen && els.searchBox && !els.searchBox.contains(e.target)) closeSearch();
    });

    document.addEventListener('keydown', e => {
      const t = e.target;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
      }
    });
  }

  /* =========================================================
     6. 关注列表
     ========================================================= */
  function renderWatchlist() {
    const watched = state.watchlist
      .map(id => ITEM_MAP.get(id))
      .filter(Boolean)
      .sort((a, b) => b.change24h - a.change24h);

    els.watchCount.textContent = String(watched.length);
    els.watchCountTop.textContent = String(watched.length);
    const shortcut = els.watchCountTop.closest('.watch-shortcut');
    if (shortcut) shortcut.setAttribute('aria-label', `查看关注列表，共 ${watched.length} 件`);

    if (!watched.length) {
      els.watchInsight.hidden = true;
      els.watchInsight.innerHTML = '';
      els.watchAvg.innerHTML = '<small>组合 24H 均值</small><b class="flat">--</b>';
      els.watchSummary.innerHTML = '<span>等权组合 · <b>0</b> 件</span><span>还没有关注标的</span>';
      els.watchList.innerHTML = `<div class="watch-empty">
        <div class="empty-ico" aria-hidden="true">${icon('i-star')}</div>
        <b>关注列表还是空的</b>
        在行情表或走势图里点击星标，把想盯的子弹、装备加进来。
        <br><button type="button" class="btn btn-ghost btn-sm" data-watch-suggest>添加今日热门 4 件</button>
      </div>`;
      return;
    }

    const avg = mean(watched.map(i => i.change24h));
    els.watchAvg.innerHTML = `<small>组合 24H 均值</small><b class="${pctClass(avg)}">${fmtSignedPct(avg)}</b>`;
    const up = watched.filter(i => i.change24h > 0.00005).length;
    const down = watched.filter(i => i.change24h < -0.00005).length;
    const flat = watched.length - up - down;
    els.watchSummary.innerHTML = `<span>等权组合 · <b>${watched.length}</b> 件</span><span>上涨 <b class="up">${up}</b> · 下跌 <b class="down">${down}</b> · 平盘 <b>${flat}</b></span>`;

    const strongest = watched[0];
    const weakest = watched[watched.length - 1];
    els.watchInsight.hidden = false;
    els.watchInsight.innerHTML = `<div class="wi"><small>${icon('i-trend-up')} 关注最强</small><b>${esc(strongest.name)}</b><span class="${pctClass(strongest.change24h)}">${fmtSignedPct(strongest.change24h)}</span></div><div class="wi"><small>${icon('i-trend-down')} 关注最弱</small><b>${esc(weakest.name)}</b><span class="${pctClass(weakest.change24h)}">${fmtSignedPct(weakest.change24h)}</span></div>`;

    els.watchList.innerHTML = watched.map(item => {
      const selected = item.id === state.selectedId;
      return `<div class="watch-row ${selected ? 'is-selected' : ''}" data-watch-row="${item.id}">
        <button type="button" class="watch-main" data-select-item="${item.id}" aria-label="查看 ${esc(item.name)} 走势">
          <span class="item-icon sm ${item.catCls}" aria-hidden="true">${icon(item.catIcon)}</span>
          <span class="watch-info">
            <span class="watch-name">${esc(item.name)}</span>
            <span class="watch-meta">${esc(item.srcShort)} · <b>${fmtNum(item.price)}</b> /${item.unit}</span>
          </span>
          <span class="watch-spark" aria-hidden="true">${sparklineSVG(item, 46, 22, 20)}</span>
          <span class="watch-pct ${pctClass(item.change24h)}">${fmtSignedPct(item.change24h)}</span>
        </button>
        <button type="button" class="star-btn sm is-on" data-watch-toggle="${item.id}" aria-label="取消关注 ${esc(item.name)}" aria-pressed="true">${icon('i-star')}</button>
      </div>`;
    }).join('');
  }

  function toggleWatch(id, source = 'table') {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    const idx = state.watchlist.indexOf(id);
    const added = idx < 0;
    if (added) state.watchlist.unshift(id);
    else state.watchlist.splice(idx, 1);
    saveWatchlist();

    renderWatchlist();
    renderTable();
    syncChartStar();

    if (source === 'table') {
      const btn = els.marketRows.querySelector(`[data-watch-toggle="${id}"]`);
      if (btn) btn.focus({ preventScroll: true });
    } else if (source === 'watch') {
      const btn = els.watchList.querySelector(`[data-watch-toggle="${id}"]`);
      if (btn) btn.focus({ preventScroll: true });
      else {
        const suggest = els.watchList.querySelector('[data-watch-suggest]');
        if (suggest) suggest.focus({ preventScroll: true });
      }
    }
    showToast(added ? `已关注 ${item.name}` : `已取消关注 ${item.name}`, added ? 'i-star' : 'i-x');
  }

  function addPopularWatch() {
    const add = [...ITEMS].sort((a, b) => b.change24h - a.change24h).filter(i => !isWatched(i.id)).slice(0, 4);
    if (!add.length) {
      showToast('今日热门物品已全部在关注列表中', 'i-check');
      return;
    }
    add.forEach(i => state.watchlist.push(i.id));
    saveWatchlist();
    renderWatchlist();
    renderTable();
    const btn = els.watchList.querySelector('[data-watch-toggle]');
    if (btn) btn.focus({ preventScroll: true });
    showToast(`已添加 ${add.length} 件热门物品到关注`, 'i-star');
  }

  function updateWatchSelection() {
    $$('.watch-row', els.watchList).forEach(row => {
      row.classList.toggle('is-selected', row.dataset.watchRow === state.selectedId);
    });
  }

  /* =========================================================
     7. 小图表：走势缩略线
     ========================================================= */
  function sparklineSVG(item, w, h, points) {
    let vals = [];
    if (item.real && item.realSeries && item.realSeries.length) {
      const s = item.realSeries;
      const endT = Math.max(s[s.length - 1].t, item.sampledAt || 0);
      const startT = endT - 7 * DAY_MS;
      let raw = s.filter(pt => pt.t >= startT).map(pt => pt.p);
      if (raw.length < 2) raw = s.slice(-Math.min(s.length, 10)).map(pt => pt.p);
      if (raw.length === 1) raw.push(raw[0]);
      if (raw.length > points + 1) {
        for (let k = 0; k <= points; k++) vals.push(raw[Math.round(k * (raw.length - 1) / points)]);
      } else {
        vals = raw;
      }
    } else {
      const start = IDX_7D;
      const last = HIST_STEPS - 1;
      const total = last - start;
      for (let k = 0; k <= points; k++) {
        const idx = k === points ? last : start + Math.round(k * total / points);
        vals.push(item.hist[idx]);
      }
    }
    let mn = Infinity, mx = -Infinity;
    for (const v of vals) { if (v < mn) mn = v; if (v > mx) mx = v; }
    if (mx - mn < Math.max(0.0001, mx * 0.0008)) {
      const p = Math.max(0.0001, mx * 0.004);
      mn -= p; mx += p;
    }
    const padX = 1.5, padY = 3;
    const denom = Math.max(1, vals.length - 1);
    const coords = vals.map((v, i) => {
      const x = padX + (i / denom) * (w - padX * 2);
      const y = padY + ((mx - v) / (mx - mn)) * (h - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg class="spark ${pctClass(item.change7d)}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polyline points="${coords}"/></svg>`;
  }

  /* =========================================================
     8. KPI 与快讯条
     ========================================================= */
  function renderKpis() {
    const adv = ITEMS.filter(i => i.change24h > 0.00005).length;
    const dec = ITEMS.filter(i => i.change24h < -0.00005).length;
    const flat = ITEMS.length - adv - dec;
    const avg = mean(ITEMS.map(i => i.change24h));
    const breadth = (adv + dec) ? adv / (adv + dec) : 0.5;
    const score = clamp(50 + (breadth - 0.5) * 72 + Math.tanh(avg * 16) * 18, 5, 95);
    const stateLabel = score >= 65 ? '强势偏多' : score >= 55 ? '偏多' : score >= 45 ? '中性震荡' : score >= 35 ? '偏空' : '恐慌偏空';
    const stateCls = score >= 55 ? 'up' : score <= 45 ? 'down' : 'flat';

    els.kpiSentiment.innerHTML = `
      <div class="kpi-top"><span>市场情绪 · 24H</span><span class="kpi-ico">${icon('i-gauge')}</span></div>
      <div class="kpi-main"><strong class="kpi-score">${score.toFixed(1)}</strong><span class="kpi-state ${stateCls}">${stateLabel}</span></div>
      <div class="sentiment-bar" role="img" aria-label="市场情绪指数 ${score.toFixed(1)}，${stateLabel}"><span class="sentiment-marker" style="left:${score.toFixed(1)}%"></span></div>
      <div class="kpi-sub"><span>上涨 <b class="up">${adv}</b> · 下跌 <b class="down">${dec}</b> · 平盘 <b>${flat}</b></span><span class="mini-cta">均值 <b class="${pctClass(avg)}">${fmtSignedPct(avg)}</b></span></div>`;

    const sorted = [...ITEMS].sort((a, b) => b.change24h - a.change24h);
    const top = sorted[0];
    const bottom = sorted[sorted.length - 1];

    els.kpiTop.dataset.kpiItem = top.id;
    els.kpiTop.setAttribute('aria-label', `查看 24 小时领涨物品 ${top.name}`);
    els.kpiTop.innerHTML = `
      <div class="kpi-top"><span>24H 领涨</span><span class="kpi-ico">${icon('i-trend-up')}</span></div>
      <div class="kpi-main"><span class="kpi-name">${esc(top.name)}</span><span class="kpi-pct ${pctClass(top.change24h)}">${fmtSignedPct(top.change24h)}</span></div>
      <div class="kpi-sub"><span>现价 <b>${fmtNum(top.price)}</b> /${top.unit}</span><span class="mini-cta">查看走势 ${icon('i-arrow-up-right')}</span></div>`;

    els.kpiBottom.dataset.kpiItem = bottom.id;
    els.kpiBottom.setAttribute('aria-label', `查看 24 小时领跌物品 ${bottom.name}`);
    els.kpiBottom.innerHTML = `
      <div class="kpi-top"><span>24H 领跌</span><span class="kpi-ico">${icon('i-trend-down')}</span></div>
      <div class="kpi-main"><span class="kpi-name">${esc(bottom.name)}</span><span class="kpi-pct ${pctClass(bottom.change24h)}">${fmtSignedPct(bottom.change24h)}</span></div>
      <div class="kpi-sub"><span>现价 <b>${fmtNum(bottom.price)}</b> /${bottom.unit}</span><span class="mini-cta">查看走势 ${icon('i-arrow-up-right')}</span></div>`;

    const hasReal = ITEMS.some(i => i.real);
    const ops = ITEMS.filter(i => i.contactPrice != null && i.discount != null && i.discount >= 0.04 && (!hasReal || i.real)).sort((a, b) => b.discount - a.discount);
    const best = ops[0];
    els.kpiContact.title = '联系人价为演示参考（实时市场价 × 演示折扣系数），不代表游戏内真实兑换价';
    if (best) {
      els.kpiContact.disabled = false;
      els.kpiContact.dataset.kpiItem = best.id;
      els.kpiContact.setAttribute('aria-label', `查看联系人价差机会，最大折价 ${best.name} ${(best.discount * 100).toFixed(1)}%`);
    } else {
      els.kpiContact.disabled = true;
      delete els.kpiContact.dataset.kpiItem;
      els.kpiContact.setAttribute('aria-label', '当前暂无显著联系人价差机会');
    }
    els.kpiContact.innerHTML = `
      <div class="kpi-top"><span>联系人价差机会</span><span class="kpi-ico">${icon('i-layers')}</span></div>
      <div class="kpi-main"><strong class="kpi-score" style="color:var(--amber-2)">${ops.length}</strong><span class="kpi-state">${ops.length ? '个物品折价 ≥ 4%' : '暂无显著机会'}</span></div>
      <div class="kpi-sub"><span>${best ? `最大：<b>${esc(best.name)}</b> 低 <b class="cyan">${(best.discount * 100).toFixed(1)}%</b>` : '联系人价与市场价接近，暂无明显套利空间'}</span>${best ? `<span class="mini-cta">查看 ${icon('i-arrow-up-right')}</span>` : ''}</div>`;
  }

  function tickerItemHTML(item, dup) {
    return `<span class="ticker-item" data-ticker-id="${item.id}" ${dup ? 'data-dup="true" aria-hidden="true"' : ''}><b>${esc(item.name)}</b><span class="t-price">${fmtNum(item.price)}</span><span class="t-pct ${pctClass(item.change24h)}">${fmtSignedPct(item.change24h)}</span></span>`;
  }

  function updateTicker() {
    const sorted = [...ITEMS].sort((a, b) => b.change24h - a.change24h);
    const gain = sorted.slice(0, 5);
    const lose = sorted.slice(-3).reverse();
    const list = [...gain, ...lose];
    const order = list.map(i => i.id).join('|');
    if (state.tickerOrder !== order) {
      state.tickerOrder = order;
      els.tickerTrack.innerHTML = list.map(i => tickerItemHTML(i, false)).join('') + list.map(i => tickerItemHTML(i, true)).join('');
      return;
    }
    els.tickerTrack.querySelectorAll('.ticker-item').forEach(el => {
      const item = ITEM_MAP.get(el.dataset.tickerId);
      if (!item) return;
      const priceEl = el.querySelector('.t-price');
      const pctEl = el.querySelector('.t-pct');
      priceEl.textContent = fmtNum(item.price);
      pctEl.textContent = fmtSignedPct(item.change24h);
      pctEl.className = `t-pct ${pctClass(item.change24h)}`;
    });
  }

  /* =========================================================
     9. 走势主图
     ========================================================= */
  function getRangeData(item, range) {
    const cfg = RANGE_CONFIG[range];
    const targetDays = cfg.spanMs / DAY_MS;
    if (item.real && item.realSeries && item.realSeries.length) {
      const s = item.realSeries;
      const endT = Math.max(s[s.length - 1].t, item.sampledAt || 0);
      const cutoff = endT - cfg.spanMs - 10 * 60 * 1000;
      let pts = s.filter(pt => pt.t >= cutoff).map(pt => ({ t: pt.t, p: pt.p }));
      if (pts.length < 2) pts = s.slice(-Math.min(s.length, 298)).map(pt => ({ t: pt.t, p: pt.p }));
      if (!pts.length) pts = [{ t: endT - 30 * 60 * 1000, p: item.price }, { t: endT, p: item.price }];
      if (pts.length === 1) pts.unshift({ t: pts[0].t - 30 * 60 * 1000, p: pts[0].p });
      pts[pts.length - 1] = { t: endT, p: item.price };
      return { pts, real: true, actualSpanMs: pts[pts.length - 1].t - pts[0].t, historyDays: item.historyDays || 0, targetDays };
    }
    let start = IDX_24H, step = 1;
    if (range === '7d') { start = IDX_7D; step = 8; }
    else if (range === '30d') { start = 0; step = 24; }
    const out = [];
    const now = Date.now();
    for (let i = start; i < HIST_STEPS - 1; i += step) {
      out.push({ t: now - (HIST_STEPS - 1 - i) * STEP_MS, p: item.hist[i] });
    }
    out.push({ t: now, p: item.price });
    return { pts: out, real: false, actualSpanMs: out[out.length - 1].t - out[0].t, historyDays: 30, targetDays };
  }

  function updateChartProv(item) {
    if (!els.chartProv) return;
    els.chartProv.hidden = false;
    if (!item.real) {
      els.chartProv.className = 'prov-pill is-demo';
      els.chartProv.textContent = '演示数据';
      els.chartProv.title = '该物品暂无 KamonaStats 实时报价，使用站内演示行情';
      return;
    }
    const isLive = state.live.endpoint && state.live.mode === 'live';
    els.chartProv.className = `prov-pill ${isLive ? 'is-live' : 'is-snapshot'}`;
    els.chartProv.textContent = isLive ? 'KamonaStats 实时采样' : 'KamonaStats 采样快照';
    els.chartProv.title = `${item.kamonaName || ''}${item.match === 'equivalent' ? '（对应映射）' : ''} · 采样时间 ${item.sampledAt ? fmtDate(item.sampledAt) : '未知'}${item.kamonaNote ? ' · ' + item.kamonaNote : ''}`;
  }

  function syncChartStar() {
    const item = ITEM_MAP.get(state.selectedId);
    if (!item) return;
    const on = isWatched(item.id);
    els.chartStar.classList.toggle('is-on', on);
    els.chartStar.setAttribute('aria-pressed', String(on));
    els.chartStar.setAttribute('aria-label', (on ? '取消关注 ' : '关注 ') + item.name);
  }

  function renderChart() {
    const item = ITEM_MAP.get(state.selectedId);
    if (!item) return;
    const cfg = RANGE_CONFIG[state.range];

    els.chartIcon.className = `item-icon ${item.catCls}`;
    els.chartIcon.innerHTML = icon(item.catIcon);
    els.chartName.textContent = item.name;
    els.chartSource.textContent = item.srcLabel;
    els.chartSource.className = `source-pill ${item.srcType === 'market' ? 'is-market' : 'is-contact'}`;
    els.chartSub.textContent = `${item.short} · ${item.catLabel}`;
    els.chartPrice.textContent = fmtNum(item.price);
    els.chartUnit.textContent = `/${item.unit}`;
    $$('button', els.rangeTabs).forEach(btn => {
      const on = btn.dataset.range === state.range;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    syncChartStar();
    updateChartProv(item);

    const rangeData = getRangeData(item, state.range);
    const basePts = rangeData.pts;
    const first = basePts[0].p;
    const last = basePts[basePts.length - 1].p;
    const rangeChange = first > 0 ? last / first - 1 : 0;
    els.chartRangePill.className = `change-pill ${pctClass(rangeChange)}`;
    els.chartRangePill.textContent = `${tri(rangeChange)} ${fmtSignedPct(rangeChange)}`;
    const partialHistory = rangeData.real && state.range !== '24h' && rangeData.historyDays < rangeData.targetDays * 0.9;
    els.chartRangeNote.textContent = partialHistory
      ? `${cfg.label} · 已累计 ${rangeData.historyDays.toFixed(1)} 天`
      : `${cfg.label}涨跌`;
    els.chartRangeNote.title = rangeData.real
      ? 'KamonaStats 匿名接口仅提供 24 小时历史；7D / 30D 由本地采集按 30 分钟逐步累计'
      : '';
    els.chartTickPill.className = `tick-pill ${pctClass(item.tickPct)}`;
    els.chartTickPill.textContent = `本次刷新 ${fmtSignedPct(item.tickPct)}`;

    let lo = Infinity, hi = -Infinity;
    for (const pt of basePts) { if (pt.p < lo) lo = pt.p; if (pt.p > hi) hi = pt.p; }
    const amp = lo > 0 ? (hi - lo) / lo : 0;
    let statsHtml = `<span>区间最高<b>${fmtNum(hi)}</b></span><i></i><span>区间最低<b>${fmtNum(lo)}</b></span><i></i><span>区间振幅<b>${(amp * 100).toFixed(1)}%</b></span>`;

    const wrap = els.chartSvgWrap;
    const W = Math.max(280, Math.round(wrap.clientWidth || 620));
    const H = Math.max(180, Math.round(wrap.clientHeight || 300));
    const padL = 8, padR = 58, padT = 16, padB = 26;
    const iw = Math.max(80, W - padL - padR);
    const ih = Math.max(80, H - padT - padB);

    let dLo = lo, dHi = hi;
    if (dHi - dLo < Math.max(1, dHi * 0.002)) {
      const p = Math.max(1, dHi * 0.006);
      dLo -= p; dHi += p;
    }
    const pad = (dHi - dLo) * 0.12;
    const yMin = dLo - pad;
    const yMax = dHi + pad;

    const t0 = basePts[0].t;
    const t1 = basePts[basePts.length - 1].t;
    const tSpan = t1 - t0;
    const xOf = i => padL + (basePts.length <= 1 ? 0 : (tSpan > 0 ? (basePts[i].t - t0) / tSpan : i / (basePts.length - 1)) * iw);
    const yOf = v => padT + ((yMax - v) / (yMax - yMin)) * ih;
    const pts = basePts.map((pt, i) => ({ x: xOf(i), y: yOf(pt.p), p: pt.p, t: pt.t }));

    let contactLine = false;
    let contactY = null;
    if (item.contactPrice != null) {
      const cp = item.contactPrice;
      if (cp >= yMin + (yMax - yMin) * 0.04 && cp <= yMax - (yMax - yMin) * 0.04) {
        contactLine = true;
        contactY = yOf(cp);
      }
    }

    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const y = padT + ih * (g / 4);
      const val = yMax - (yMax - yMin) * (g / 4);
      grid += `<line class="grid-line ${g === 4 ? 'is-base' : ''}" x1="${padL}" y1="${y.toFixed(1)}" x2="${(padL + iw).toFixed(1)}" y2="${y.toFixed(1)}"/><text class="axis-text" x="${(padL + iw + 9).toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${fmtAxis(val)}</text>`;
    }

    let xLabels = '';
    const useTimeLabel = state.range === '24h' || tSpan < 1.5 * DAY_MS;
    for (let k = 0; k <= 4; k++) {
      const f = k / 4;
      const x = padL + iw * f;
      const ts = t0 + tSpan * f;
      const anchor = k === 0 ? 'start' : k === 4 ? 'end' : 'middle';
      xLabels += `<text class="axis-text" x="${x.toFixed(1)}" y="${H - 6}" text-anchor="${anchor}">${fmtXLabel(ts, useTimeLabel)}</text>`;
    }

    const linePath = pts.map((pt, i) => `${i ? 'L' : 'M'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${(padL + iw).toFixed(1)} ${(padT + ih).toFixed(1)} L${padL.toFixed(1)} ${(padT + ih).toFixed(1)} Z`;

    let contactSvg = '';
    if (contactLine) {
      const ly = contactY - padT < 11 ? contactY + 13 : contactY - 6;
      contactSvg = `<line class="contact-line" x1="${padL}" y1="${contactY.toFixed(1)}" x2="${(padL + iw).toFixed(1)}" y2="${contactY.toFixed(1)}"/><text class="contact-label" x="${(padL + 4).toFixed(1)}" y="${ly.toFixed(1)}">演示联系人 ${fmtNum(item.contactPrice)}</text>`;
    }

    const lastPt = pts[pts.length - 1];
    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">
      ${grid}${xLabels}
      <path class="area-path" d="${areaPath}"/>
      ${contactSvg}
      <path class="line-path" d="${linePath}"/>
      <circle class="live-dot-svg" cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="3.8"/>
      <g id="chartCross" style="display:none">
        <line id="crossV" class="crosshair-line" x1="0" y1="${padT}" x2="0" y2="${(padT + ih).toFixed(1)}"/>
        <line id="crossH" class="crosshair-line" x1="${padL}" y1="0" x2="${(padL + iw).toFixed(1)}" y2="0"/>
        <circle id="crossDot" class="crosshair-dot" cx="0" cy="0" r="4.6"/>
      </g>
    </svg>`;
    wrap.setAttribute('aria-label', `${item.name}${cfg.label}走势图：从 ${fmtNum(first)} 到 ${fmtNum(last)}，涨跌 ${fmtSignedPct(rangeChange)}`);

    state.chartGeom = { itemId: item.id, range: state.range, pts, W, H };

    if (item.contactPrice != null) {
      if (contactLine) {
        els.contactLegend.hidden = false;
        els.contactLegendPrice.textContent = fmtNum(item.contactPrice);
      } else {
        els.contactLegend.hidden = true;
      }
      const d = item.discount;
      statsHtml += `<i></i><span>演示联系人价<b>${fmtNum(item.contactPrice)}</b><em>${d >= 0 ? '折价' : '溢价'} ${Math.abs(d * 100).toFixed(1)}%</em></span>`;
    } else {
      els.contactLegend.hidden = true;
    }
    els.chartStats.innerHTML = statsHtml;

    hideChartTooltip();
  }

  function hideChartTooltip() {
    if (els.chartTooltip) els.chartTooltip.hidden = true;
    const cross = document.getElementById('chartCross');
    if (cross) cross.style.display = 'none';
  }

  function showChartPoint(index) {
    const g = state.chartGeom;
    if (!g) return;
    const item = ITEM_MAP.get(g.itemId);
    const pt = g.pts[index];
    if (!item || !pt) return;

    const cross = document.getElementById('chartCross');
    const vLine = document.getElementById('crossV');
    const hLine = document.getElementById('crossH');
    const dot = document.getElementById('crossDot');
    if (cross && vLine && hLine && dot) {
      cross.style.display = '';
      vLine.setAttribute('x1', pt.x.toFixed(1));
      vLine.setAttribute('x2', pt.x.toFixed(1));
      hLine.setAttribute('y1', pt.y.toFixed(1));
      hLine.setAttribute('y2', pt.y.toFixed(1));
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', pt.y.toFixed(1));
    }

    const first = g.pts[0].p;
    const chg = first > 0 ? pt.p / first - 1 : 0;
    const contactRow = item.contactPrice != null
      ? `<div class="tt-row"><span>演示联系人价</span><b class="cyan">${fmtNum(item.contactPrice)} · ${item.discount >= 0 ? '折价' : '溢价'} ${Math.abs(item.discount * 100).toFixed(1)}%</b></div>`
      : '';
    els.chartTooltip.innerHTML = `<div class="tt-time">${fmtDate(pt.t)}</div>
      <div class="tt-price">${fmtNum(pt.p)}<small>/${item.unit}</small></div>
      <div class="tt-row"><span>较区间起点</span><b class="${pctClass(chg)}">${fmtSignedPct(chg)}</b></div>${contactRow}`;
    els.chartTooltip.hidden = false;

    const wrapRect = els.chartSvgWrap.getBoundingClientRect();
    const canvasRect = els.chartCanvas.getBoundingClientRect();
    const px = (pt.x / g.W) * wrapRect.width + (wrapRect.left - canvasRect.left);
    const py = (pt.y / g.H) * wrapRect.height + (wrapRect.top - canvasRect.top);
    const tw = els.chartTooltip.offsetWidth;
    const th = els.chartTooltip.offsetHeight;
    let left = px + 16;
    if (left + tw > canvasRect.width - 4) left = px - tw - 16;
    left = clamp(left, 4, Math.max(4, canvasRect.width - tw - 4));
    const top = clamp(py - th / 2, 4, Math.max(4, canvasRect.height - th - 4));
    els.chartTooltip.style.left = `${left}px`;
    els.chartTooltip.style.top = `${top}px`;
  }

  function bindChartPointer() {
    const canvas = els.chartCanvas;
    const handle = e => {
      const g = state.chartGeom;
      if (!g || !g.pts || !g.pts.length) return;
      const rect = els.chartSvgWrap.getBoundingClientRect();
      if (!rect.width) return;
      const x = ((e.clientX - rect.left) / rect.width) * g.W;
      let best = 0, bd = Infinity;
      for (let i = 0; i < g.pts.length; i++) {
        const d = Math.abs(g.pts[i].x - x);
        if (d < bd) { bd = d; best = i; }
      }
      showChartPoint(best);
    };
    canvas.addEventListener('pointermove', handle);
    canvas.addEventListener('pointerdown', handle);
    canvas.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hideChartTooltip(); });
    canvas.addEventListener('pointercancel', hideChartTooltip);
  }

  function selectItem(id, opts = {}) {
    if (!ITEM_MAP.has(id)) return;
    const changed = state.selectedId !== id;
    state.selectedId = id;
    if (opts.range) state.range = opts.range;
    renderChart();
    updateTableSelection();
    updateWatchSelection();
    syncChartStar();
    if (opts.scroll) scrollToEl(els.chartCard, 86);
    if (opts.toast && changed) showToast(`走势图已切换至 ${ITEM_MAP.get(id).name}`, 'i-trend-up');
  }

  /* =========================================================
     10. 行情表
     ========================================================= */
  function pageSize() {
    return window.innerWidth <= 640 ? 6 : 8;
  }

  function passesFilters(item, ignoreCat = false) {
    if (!ignoreCat && state.filters.cat !== 'all' && item.cat !== state.filters.cat) return false;
    if (state.filters.source !== 'all' && item.src !== state.filters.source) return false;
    if (state.filters.watchOnly && !isWatched(item.id)) return false;
    const tokens = queryTokens();
    if (tokens.length && !tokens.every(t => item._hay.includes(t))) return false;
    return true;
  }

  function sortItems(arr) {
    const s = state.filters.sort;
    const copy = arr.slice();
    switch (s) {
      case 'change_desc': return copy.sort((a, b) => b.change24h - a.change24h);
      case 'change_asc': return copy.sort((a, b) => a.change24h - b.change24h);
      case 'price_desc': return copy.sort((a, b) => b.price - a.price);
      case 'price_asc': return copy.sort((a, b) => a.price - b.price);
      case 'tick_desc': return copy.sort((a, b) => b.tickPct - a.tickPct);
      case 'tick_asc': return copy.sort((a, b) => a.tickPct - b.tickPct);
      case 'name_asc': return copy.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'));
      default: return copy;
    }
  }

  function getFilteredItems() {
    return sortItems(ITEMS.filter(item => passesFilters(item)));
  }

  function sourcePill(item) {
    return `<span class="source-pill ${item.srcType === 'market' ? 'is-market' : 'is-contact'}">${esc(item.srcLabel)}</span>`;
  }

  function updateCategoryTabs() {
    const defs = [{ key: 'all', label: '全部' }].concat(CATEGORY_ORDER.map(k => ({ key: k, label: CATEGORIES[k].label })));
    const hadFocus = els.catTabs.contains(document.activeElement);
    els.catTabs.innerHTML = defs.map(d => {
      const count = ITEMS.filter(it => (d.key === 'all' || it.cat === d.key) && passesFilters(it, true)).length;
      const on = state.filters.cat === d.key;
      return `<button type="button" class="cat-tab ${on ? 'is-active' : ''}" role="tab" aria-selected="${on}" data-cat="${d.key}">${d.label}<small>${count}</small></button>`;
    }).join('');
    if (hadFocus) {
      const active = els.catTabs.querySelector('.cat-tab.is-active');
      if (active) active.focus({ preventScroll: true });
    }
  }

  function renderMarketHead() {
    const sort = state.filters.sort;
    const arrow = key => sort.startsWith(key + '_') ? (sort.endsWith('_desc') ? 'desc' : 'asc') : '';
    const sorted = key => sort.startsWith(key + '_') ? 'is-sorted' : '';
    const arrowHtml = key => `<span class="sort-arrow ${arrow(key)}" aria-hidden="true"></span>`;
    els.marketHead.innerHTML = `<div class="market-head-row" role="row">
      <div class="cell cell-item" role="columnheader">物品</div>
      <div class="cell cell-source" role="columnheader">来源 / 演示联系人价</div>
      <button type="button" class="cell cell-price th-btn ${sorted('price')}" data-sort="price" role="columnheader" aria-label="按最新价排序">最新价${arrowHtml('price')}</button>
      <button type="button" class="cell cell-tick th-btn ${sorted('tick')}" data-sort="tick" role="columnheader" aria-label="按 15 秒涨跌排序">15秒${arrowHtml('tick')}</button>
      <button type="button" class="cell cell-change th-btn ${sorted('change')}" data-sort="change" role="columnheader" aria-label="按 24 小时涨跌排序">24H${arrowHtml('change')}</button>
      <div class="cell cell-spark" role="columnheader">近期走势</div>
      <div class="cell cell-actions" role="columnheader">操作</div>
    </div>`;
  }

  function renderMarketRows(rows) {
    const now = Date.now();
    els.marketRows.innerHTML = rows.map(item => {
      const flashOn = (state.flashUntil[item.id] || 0) > now && item.tickDelta !== 0;
      const flash = flashOn ? (item.tickDelta > 0 ? 'flash-up' : 'flash-down') : '';
      const tk = item.tickPct;
      const tkCls = pctClass(tk);
      const arrow = tri(tk);
      const cls24 = pctClass(item.change24h);
      const watched = isWatched(item.id);
      const selected = item.id === state.selectedId;
      const priceSub = item.price >= 10000 ? `≈ ${fmtCompact(item.price)}` : `柯恩币 / ${item.unit}`;
      const contactHtml = item.contactPrice != null
        ? `<span class="contact-mini" title="联系人价为演示参考：按市场价 × 演示折扣系数计算，不代表游戏内真实兑换价">联系人价 <b>${fmtNum(item.contactPrice)}</b> · ${item.discount >= 0 ? '低' : '高'} ${(Math.abs(item.discount) * 100).toFixed(1)}%</span>`
        : '<span class="contact-mini no-contact">仅市场流通</span>';
      return `<div class="market-row ${selected ? 'is-selected' : ''}" role="row" tabindex="0" aria-selected="${selected}" data-id="${item.id}">
        <div class="cell cell-item" role="cell">
          <span class="item-icon ${item.catCls}" aria-hidden="true">${icon(item.catIcon)}</span>
          <div class="item-text"><span class="item-name">${esc(item.name)}</span><span class="item-sub"><span class="prov-inline ${item.real ? 'is-real' : ''}">${item.real ? '采样' : '演示'}</span>${esc(item.short)} · ${item.catLabel}</span></div>
        </div>
        <div class="cell cell-source" role="cell" data-label="来源">${sourcePill(item)}${contactHtml}</div>
        <div class="cell cell-price ${flash}" role="cell" data-label="最新价"><span class="price-main">${fmtNum(item.price)}<small>/${item.unit}</small></span><span class="price-sub">${priceSub}</span></div>
        <div class="cell cell-tick ${tkCls}" role="cell" data-label="15秒"><span><span class="tick-arrow" aria-hidden="true">${arrow}</span>${fmtSignedPct(tk)}</span><small>较上次刷新</small></div>
        <div class="cell cell-change" role="cell" data-label="24H 涨跌"><span class="change-pill ${cls24}">${tri(item.change24h)} ${fmtSignedPct(item.change24h)}</span><small>近 24 小时</small></div>
        <div class="cell cell-spark" role="cell" data-label="近期走势">${sparklineSVG(item, 112, 32, 28)}</div>
        <div class="cell cell-actions" role="cell">
          <button type="button" class="act-btn act-watch ${watched ? 'is-on' : ''}" data-watch-toggle="${item.id}" aria-label="${watched ? '取消关注' : '加入关注'} ${esc(item.name)}" aria-pressed="${watched}">${icon('i-star')}<span class="act-label">${watched ? '已关注' : '关注'}</span></button>
          <button type="button" class="estimate-btn" data-estimate="${item.id}" aria-label="估算 ${esc(item.name)} 的投资收益">投资估算</button>
        </div>
      </div>`;
    }).join('');
  }

  function renderFilterNotice() {
    const bits = [];
    if (state.query.trim()) bits.push(`关键词 “<b>${esc(state.query.trim())}</b>”`);
    if (state.filters.cat !== 'all') bits.push(`类别 <b>${CATEGORIES[state.filters.cat].label}</b>`);
    if (state.filters.source !== 'all') bits.push(`来源 <b>${esc(SOURCES[state.filters.source].label)}</b>`);
    if (state.filters.watchOnly) bits.push('<b>仅看关注</b>');
    if (!bits.length) {
      els.filterNotice.hidden = true;
      els.filterNotice.innerHTML = '';
      return;
    }
    els.filterNotice.hidden = false;
    els.filterNotice.innerHTML = `<span>当前筛选：${bits.join(' · ')}</span><button type="button" data-clear-filters>清除全部</button>`;
  }

  function getPageNumbers(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const set = new Set([1, total, current - 1, current, current + 1]);
    if (current <= 3) { set.add(2); set.add(3); set.add(4); }
    if (current >= total - 2) { set.add(total - 1); set.add(total - 2); set.add(total - 3); }
    const sorted = [...set].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
    const out = [];
    let prev = 0;
    for (const p of sorted) {
      if (prev && p - prev > 1) out.push('ellipsis');
      out.push(p);
      prev = p;
    }
    return out;
  }

  function renderPager(totalPages, start, total, shown) {
    if (!total) {
      els.tableCount.textContent = '没有符合条件的物品';
      els.pager.innerHTML = '';
      return;
    }
    els.tableCount.innerHTML = `显示 <b>${start + 1}–${start + shown}</b> / 共 <b>${total}</b> 件`;
    const pages = getPageNumbers(state.page, totalPages);
    let html = `<button type="button" data-page="${state.page - 1}" aria-label="上一页" ${state.page <= 1 ? 'disabled' : ''}>${icon('i-chevron-left')}</button>`;
    for (const p of pages) {
      if (p === 'ellipsis') html += '<span class="pager-ellipsis" aria-hidden="true">…</span>';
      else html += `<button type="button" data-page="${p}" class="${p === state.page ? 'is-active' : ''}" aria-label="第 ${p} 页" ${p === state.page ? 'aria-current="page"' : ''}>${p}</button>`;
    }
    html += `<button type="button" data-page="${state.page + 1}" aria-label="下一页" ${state.page >= totalPages ? 'disabled' : ''}>${icon('i-chevron-right')}</button>`;
    els.pager.innerHTML = html;
  }

  function captureTableFocus() {
    const active = document.activeElement;
    if (!active) return null;
    if (els.marketRows.contains(active)) {
      if (active.dataset.watchToggle) return { type: 'watch', id: active.dataset.watchToggle };
      if (active.dataset.estimate) return { type: 'estimate', id: active.dataset.estimate };
      const row = active.closest('.market-row');
      if (row) return { type: 'row', id: row.dataset.id };
    }
    if (els.pager.contains(active) && active.dataset.page) return { type: 'page', page: active.dataset.page };
    return null;
  }

  function restoreTableFocus(info) {
    if (!info) return;
    let target = null;
    if (info.type === 'watch') target = els.marketRows.querySelector(`[data-watch-toggle="${info.id}"]`);
    else if (info.type === 'estimate') target = els.marketRows.querySelector(`[data-estimate="${info.id}"]`);
    else if (info.type === 'row') target = els.marketRows.querySelector(`.market-row[data-id="${info.id}"]`);
    else if (info.type === 'page') target = els.pager.querySelector(`[data-page="${info.page}"]:not(:disabled)`);
    if (target) target.focus({ preventScroll: true });
  }

  function renderTable() {
    if (!els.marketRows) return;
    const focusInfo = captureTableFocus();
    const all = getFilteredItems();
    updateCategoryTabs();
    const size = pageSize();
    state._lastPageSize = size;
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    state.page = clamp(state.page, 1, totalPages);
    const start = (state.page - 1) * size;
    const rows = all.slice(start, start + size);

    renderMarketHead();
    renderFilterNotice();
    renderMarketRows(rows);
    renderPager(totalPages, start, all.length, rows.length);

    els.sourceFilter.value = state.filters.source;
    els.sortSelect.value = state.filters.sort;
    els.watchOnlyBtn.classList.toggle('is-active', state.filters.watchOnly);
    els.watchOnlyBtn.setAttribute('aria-pressed', String(state.filters.watchOnly));

    const empty = rows.length === 0;
    els.marketTable.hidden = empty;
    els.tableEmpty.hidden = !empty;
    if (empty) {
      els.tableEmptyText.textContent = state.query.trim()
        ? `没有找到与 “${state.query.trim()}” 匹配的物品，试试更换关键词或清除筛选。`
        : '当前筛选组合下没有物品，放宽类别、来源或关注条件后再试试。';
    }
    restoreTableFocus(focusInfo);
  }

  function updateTableSelection() {
    $$('.market-row', els.marketRows).forEach(row => {
      const on = row.dataset.id === state.selectedId;
      row.classList.toggle('is-selected', on);
      row.setAttribute('aria-selected', String(on));
    });
  }

  function clearAllFilters() {
    state.query = '';
    els.searchInput.value = '';
    state.filters.cat = 'all';
    state.filters.source = 'all';
    state.filters.watchOnly = false;
    state.page = 1;
    syncSearchControls();
    closeSearch();
    renderTable();
  }

  function handleSortClick(key) {
    const pairs = {
      price: ['price_desc', 'price_asc'],
      tick: ['tick_desc', 'tick_asc'],
      change: ['change_desc', 'change_asc']
    };
    const pair = pairs[key];
    if (!pair) return;
    state.filters.sort = state.filters.sort === pair[0] ? pair[1] : pair[0];
    state.page = 1;
    renderTable();
    const btn = els.marketHead.querySelector(`[data-sort="${key}"]`);
    if (btn) btn.focus({ preventScroll: true });
  }

  function bindTable() {
    els.catTabs.addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.filters.cat = btn.dataset.cat;
      state.page = 1;
      renderTable();
    });

    els.sourceFilter.addEventListener('change', () => {
      state.filters.source = els.sourceFilter.value;
      state.page = 1;
      renderTable();
    });

    els.sortSelect.addEventListener('change', () => {
      state.filters.sort = els.sortSelect.value;
      state.page = 1;
      renderTable();
    });

    els.watchOnlyBtn.addEventListener('click', () => {
      state.filters.watchOnly = !state.filters.watchOnly;
      state.page = 1;
      renderTable();
    });

    els.marketHead.addEventListener('click', e => {
      const btn = e.target.closest('[data-sort]');
      if (btn) handleSortClick(btn.dataset.sort);
    });

    els.marketRows.addEventListener('click', e => {
      const star = e.target.closest('[data-watch-toggle]');
      if (star) { toggleWatch(star.dataset.watchToggle, 'table'); return; }
      const est = e.target.closest('[data-estimate]');
      if (est) { startEstimateFor(est.dataset.estimate); return; }
      const row = e.target.closest('.market-row');
      if (row) selectItem(row.dataset.id, { scroll: false, toast: true });
    });

    els.marketRows.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('button')) return;
      const row = e.target.closest('.market-row');
      if (!row) return;
      e.preventDefault();
      selectItem(row.dataset.id, { scroll: false, toast: true });
    });

    [els.filterNotice, els.tableEmpty].forEach(root => {
      root.addEventListener('click', e => {
        if (e.target.closest('[data-clear-filters]')) clearAllFilters();
      });
    });

    els.pager.addEventListener('click', e => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      const p = Number(btn.dataset.page);
      if (!isFinite(p)) return;
      state.page = p;
      renderTable();
      scrollToEl(els.marketSection, 84);
    });
  }

  /* =========================================================
     11. 投资估算
     ========================================================= */
  function getEstItem() {
    return ITEM_MAP.get(els.estItem.value) || ITEMS[0];
  }

  function readEstimate(showEmptyErrors = false) {
    const item = getEstItem();
    const priceRaw = els.estBuyPrice.value.trim();
    const qtyRaw = els.estQty.value.trim();
    const price = priceRaw === '' ? NaN : Number(priceRaw);
    const qty = qtyRaw === '' ? NaN : Number(qtyRaw);
    const days = clamp(Math.round(Number(els.estDays.value) || 30), 1, 90);

    let priceErr = '', qtyErr = '';
    if (priceRaw === '') {
      if (showEmptyErrors) priceErr = '请输入买入价格';
    } else if (!Number.isFinite(price) || price <= 0) {
      priceErr = '买入价格需为大于 0 的数字';
    } else if (price > 999999999) {
      priceErr = '买入价格不能超过 999,999,999';
    }
    if (qtyRaw === '') {
      if (showEmptyErrors) qtyErr = '请输入买入数量';
    } else if (!Number.isFinite(qty) || qty < 1 || Math.abs(qty - Math.round(qty)) > 1e-9) {
      qtyErr = '数量需为不小于 1 的整数';
    } else if (qty > 99999) {
      qtyErr = '单笔数量不能超过 99,999';
    }

    els.priceError.textContent = priceErr;
    els.priceError.hidden = !priceErr;
    els.priceAffix.classList.toggle('is-invalid', !!priceErr);
    els.qtyError.textContent = qtyErr;
    els.qtyError.hidden = !qtyErr;
    els.qtyStepper.classList.toggle('is-invalid', !!qtyErr);

    const valid = !priceErr && !qtyErr && priceRaw !== '' && qtyRaw !== '';
    return { item, priceRaw, qtyRaw, buyPrice: price, qty, days, priceErr, qtyErr, valid };
  }

  function updateChipStates(est) {
    const item = est.item;
    const priceTol = Math.max(item.tick * 0.55, 0.01);
    $$('[data-price-chip]', els.priceChips).forEach(btn => {
      const v = btn.dataset.priceChip === 'market' ? item.price : item.contactPrice;
      const on = Number.isFinite(est.buyPrice) && v != null && Math.abs(est.buyPrice - v) <= priceTol;
      btn.classList.toggle('is-active', on);
    });
    $$('[data-qty-chip]', els.qtyChips).forEach(btn => {
      btn.classList.toggle('is-active', Number(btn.dataset.qtyChip) === est.qty);
    });
    $$('[data-days]', els.daysChips).forEach(btn => {
      btn.classList.toggle('is-active', Number(btn.dataset.days) === est.days);
    });
  }

  function updateCostPreview(est) {
    if (est.valid) {
      els.costPreview.innerHTML = `预计投入 <b>${fmtCompact(est.buyPrice * est.qty)}</b> 柯恩币`;
    } else {
      els.costPreview.textContent = '等待有效参数';
    }
  }

  function renderPriceChips() {
    const item = getEstItem();
    const disc = item.contactPrice != null ? 1 - item.contactPrice / item.price : null;
    let html = `<button type="button" class="quick-chip" data-price-chip="market">现价 <b>${fmtNum(item.price)}</b></button>`;
    if (item.contactPrice != null) {
      html += `<button type="button" class="quick-chip is-contact" data-price-chip="contact" title="演示联系人价：实时市场价 × 演示折扣系数，不代表游戏内真实兑换价">联系人价 <b>${fmtNum(item.contactPrice)}</b><span class="tag">演示 · ${disc >= 0 ? '折价' : '溢价'} ${Math.abs(disc * 100).toFixed(1)}%</span></button>`;
    }
    els.priceChips.innerHTML = html;
  }

  function renderQtyChips() {
    const item = getEstItem();
    els.qtyChips.innerHTML = item.qtyPresets.map(n => `<button type="button" class="quick-chip" data-qty-chip="${n}">${n} ${item.unit}</button>`).join('');
  }

  function updatePriceHint() {
    const item = getEstItem();
    const src = item.real ? 'KamonaStats 采样' : '演示行情';
    if (item.contactPrice != null) {
      const d = item.discount;
      els.estPriceHint.innerHTML = `市场现价 <b>${fmtNum(item.price)}</b> /${item.unit}（${src}）· ${esc(item.srcLabel)} 演示联系人价 <b class="cyan">${fmtNum(item.contactPrice)}</b>（较现价${d >= 0 ? '低' : '高'} ${Math.abs(d * 100).toFixed(1)}%）`;
    } else {
      els.estPriceHint.innerHTML = `市场独家流通 · 当前市场价 <b>${fmtNum(item.price)}</b> /${item.unit}（${src}），无联系人报价作为锚点`;
    }
  }

  function updateDaysUI() {
    const days = clamp(Math.round(Number(els.estDays.value) || 30), 1, 90);
    els.daysValue.textContent = String(days);
    els.estDays.style.setProperty('--pct', ((days - 1) / 89 * 100).toFixed(1));
    els.daysMood.textContent = days <= 10 ? '短线交易' : days <= 35 ? '中期波段' : days <= 65 ? '中长线持有' : '长期囤货';
  }

  function setupEstimatorForItem(id, opts = {}) {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    const resetPrice = opts.resetPrice !== false;
    const resetQty = opts.resetQty !== false;
    const resetDays = opts.resetDays === true;

    els.estItem.value = id;
    els.estItemIcon.className = `item-icon sm ${item.catCls}`;
    els.estItemIcon.innerHTML = icon(item.catIcon);
    els.estItemMeta.textContent = `${item.catLabel} · ${item.srcLabel}${item.contactPrice != null ? ' · 演示联系人渠道' : ' · 仅市场流通'} · ${item.real ? '真实采样' : '演示行情'}`;
    els.estPriceUnit.textContent = item.unit;
    els.estQtyUnit.textContent = item.unit;
    els.estQtyUnitLabel.textContent = `单位：${item.unit}`;

    if (resetPrice) els.estBuyPrice.value = String(item.contactPrice != null ? item.contactPrice : item.price);
    if (resetQty) els.estQty.value = String(item.qty);
    if (resetDays) els.estDays.value = '30';

    renderPriceChips();
    renderQtyChips();
    updatePriceHint();
    updateDaysUI();

    const est = readEstimate(false);
    updateChipStates(est);
    updateCostPreview(est);
    renderEstimateResult(est, false);
  }

  function refreshEstimatorAfterMarket() {
    if (!els.estItem) return;
    const item = getEstItem();
    if (!item) return;
    renderPriceChips();
    updatePriceHint();
    const est = readEstimate(false);
    updateChipStates(est);
    updateCostPreview(est);
    renderEstimateResult(est, false);
  }

  function refreshEstimatorAfterInput() {
    const est = readEstimate(false);
    updateChipStates(est);
    updateCostPreview(est);
    renderEstimateResult(est, false);
  }

  function startEstimateFor(id) {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    setupEstimatorForItem(id, { resetPrice: true, resetQty: true, resetDays: false });
    scrollToEl(els.estSection, 84);
    els.calcResult.classList.remove('result-updated');
    void els.calcResult.offsetWidth;
    els.calcResult.classList.add('result-updated');
    showToast(`已载入 ${item.name} 的估算参数`, 'i-calc');
  }

  // ---- 统计与模型 ----
  function normCdf(x) {
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
    return 0.5 * (1 + sign * y);
  }

  function computeProjection(item, buyPrice, qty, days) {
    const p = item.price;
    const r24 = item.change24h, r7 = item.change7d, r30 = item.change30d;

    let hi30 = -Infinity, lo30 = Infinity;
    if (item.real && Number.isFinite(item.hi30) && Number.isFinite(item.lo30)) {
      hi30 = item.hi30;
      lo30 = item.lo30;
    } else {
      for (let i = 0; i < HIST_STEPS; i += 12) {
        const v = item.hist[i];
        if (v > hi30) hi30 = v;
        if (v < lo30) lo30 = v;
      }
    }
    hi30 = Math.max(hi30, p);
    lo30 = Math.min(lo30, p);
    const historyDays = item.real ? (item.historyDays || 1) : 30;

    const momentum = 0.45 * r24 + 0.35 * r7 + 0.20 * (r30 / 4);
    const dev = Math.log(p / item.avg30);
    const trendPerDay = clamp(0.35 * momentum / 7, -0.006, 0.006);
    const reversionPerDay = clamp(-0.05 * dev, -0.004, 0.004);
    const drift = trendPerDay + reversionPerDay;

    const expectedPrice = p * Math.exp(drift * days);
    const sigma = clamp(item.volDaily * Math.sqrt(days) * 0.85, 0.004, 0.7);
    const optimisticPrice = expectedPrice * Math.exp(sigma);
    const cautiousPrice = expectedPrice * Math.exp(-sigma);
    const prob = normCdf(Math.log(expectedPrice / buyPrice) / Math.max(sigma, 1e-4));

    const cost = buyPrice * qty;
    const expectedValue = expectedPrice * qty;
    const profit = expectedValue - cost;
    const roi = profit / cost;

    let riskScore = 6 + sigma * 100 * 1.5 + (1 - prob) * 24
      + Math.max(0, buyPrice / p - 1) * 140
      + (days > 45 ? 6 : 0) + (item.volDaily > 0.045 ? 6 : 0);
    riskScore = clamp(Math.round(riskScore), 6, 96);
    const risk = riskScore <= 38 ? { key: 'low', label: '低风险' }
      : riskScore <= 62 ? { key: 'mid', label: '中等风险' }
      : { key: 'high', label: '高风险' };

    return {
      item, buyPrice, qty, days, p, cost, expectedValue, profit, roi, sigma,
      expectedPrice, optimisticPrice, cautiousPrice, prob, drift, riskScore, risk,
      r24, r7, r30, volDaily: item.volDaily, hi30, lo30, avg30: item.avg30,
      isReal: !!item.real, historyDays,
      baseVsNow: expectedPrice / p - 1,
      optRoi: optimisticPrice / buyPrice - 1,
      baseRoi: expectedPrice / buyPrice - 1,
      cautRoi: cautiousPrice / buyPrice - 1
    };
  }

  function buildRiskTips(pr) {
    const item = pr.item;
    const tips = [];
    const premium = pr.buyPrice / pr.p - 1;
    const u = item.unit;

    if (premium > 0.015) {
      tips.push({
        level: 'warn', icon: 'i-alert',
        title: `买入价较现价溢价 ${(premium * 100).toFixed(1)}%`,
        text: `当前市场价 ${fmtNum(pr.p)} /${u}，你的成本更高、安全边际被压缩。可等待回调，或比较联系人渠道价格。`
      });
    } else if (premium < -0.015) {
      tips.push({
        level: 'good', icon: 'i-check',
        title: `买入价低于现价 ${(-premium * 100).toFixed(1)}%`,
        text: `成本优势为这笔持仓提供了一定缓冲，但仍需留意后续价格波动与出货流动性。`
      });
    } else {
      tips.push({
        level: 'info', icon: 'i-info',
        title: '买入价贴近当前市场价',
        text: `成本与现价基本持平，收益将主要取决于未来 ${pr.days} 天的价格方向。`
      });
    }

    if (item.contactPrice != null) {
      const vsContact = pr.buyPrice / item.contactPrice - 1;
      const discount = 1 - item.contactPrice / pr.p;
      if (discount > 0.02 && vsContact > 0.015) {
        tips.push({
          level: 'info', icon: 'i-info',
          title: `演示联系人渠道便宜 ${(discount * 100).toFixed(1)}%`,
          text: `${item.srcLabel} 的演示联系人价 ${fmtNum(item.contactPrice)} /${u}，较市场价低 ${fmtNum(pr.p - item.contactPrice)}；该报价按演示折扣系数计算，仅作渠道对比参考。`
        });
      } else if (discount > 0.02) {
        tips.push({
          level: 'good', icon: 'i-check',
          title: `已采用演示联系人价，折价 ${(discount * 100).toFixed(1)}%`,
          text: `${item.srcLabel} 的演示联系人价低于市场价，成本优势明显；实际游戏内库存、每日限购与真实兑换价需另行核对。`
        });
      } else if (discount < -0.02) {
        tips.push({
          level: 'info', icon: 'i-info',
          title: '市场价低于演示联系人价',
          text: `当前市场价低于演示联系人价约 ${(Math.abs(discount) * 100).toFixed(1)}%，直接从市场买入更划算；该联系人价仅作演示参考。`
        });
      }
    } else {
      tips.push({
        level: 'info', icon: 'i-info',
        title: '该物品仅在市场流通',
        text: '没有联系人报价作为价格锚点，供需和活动情绪会放大波动，建仓时更应控制仓位。'
      });
    }

    if (pr.isReal && pr.historyDays < 7) {
      tips.splice(Math.min(2, tips.length), 0, {
        level: 'info', icon: 'i-info',
        title: `真实采样历史仅累计 ${pr.historyDays.toFixed(1)} 天`,
        text: 'KamonaStats 匿名接口只提供 24 小时历史，7D / 30D 波动与均值回归暂按现有采样长度估计；本地采集会持续累计，样本变长后估算更稳定。'
      });
    }

    if (pr.sigma >= 0.16) {
      tips.push({
        level: 'warn', icon: 'i-alert',
        title: `持有期波动区间约 ±${(pr.sigma * 100).toFixed(1)}%`,
        text: `采样日均波动约 ${(pr.volDaily * 100).toFixed(2)}%，${pr.days} 天后的价格分布较宽，建议分批建仓并预设止盈止损。`
      });
    } else {
      tips.push({
        level: 'info', icon: 'i-shield',
        title: `波动风险相对可控（约 ±${(pr.sigma * 100).toFixed(1)}%）`,
        text: '历史采样波动率不支持“暴涨暴跌”的假设，但版本调整、活动或限时任务仍可能让价格快速偏离基准。'
      });
    }

    const lookback7 = pr.isReal && pr.historyDays < 6.5 ? '近期' : '7 日';
    const pos = pr.hi30 > pr.lo30 ? (pr.p - pr.lo30) / (pr.hi30 - pr.lo30) : 0.5;
    if (pr.r7 > 0.07 || pos > 0.88) {
      tips.push({
        level: 'warn', icon: 'i-alert',
        title: `${lookback7}涨幅 ${(Math.max(pr.r7, 0) * 100).toFixed(1)}%，价格位置偏高`,
        text: `现价处于采样区间的 ${(pos * 100).toFixed(0)}% 分位，追高后的回撤风险上升，可考虑分批或等待回调。`
      });
    } else if (pr.r7 < -0.06) {
      tips.push({
        level: 'warn', icon: 'i-alert',
        title: `${lookback7}下跌 ${(Math.abs(pr.r7) * 100).toFixed(1)}%，动能偏弱`,
        text: '下行趋势尚未扭转时，均值回归可能滞后；避免一次性重仓抄底，可等待企稳信号。'
      });
    } else if (pr.prob < 0.42) {
      tips.push({
        level: 'warn', icon: 'i-alert',
        title: `盈利概率仅 ${(pr.prob * 100).toFixed(0)}%`,
        text: '按当前买入价与持有期计算，亏损概率高于盈利概率；建议降低买入价或缩短持有时间。'
      });
    }

    return tips.slice(0, 4);
  }

  function resultHTML(pr) {
    const item = pr.item;
    const profitCls = pctClass(pr.profit);
    const amt = splitAmount(pr.profit);
    const sign = pr.profit > 0.5 ? '+' : pr.profit < -0.5 ? '-' : '';
    const unitLabel = amt.unit ? `${amt.unit}<small>柯恩币</small>` : '柯恩币';
    const roiCls = pctClass(pr.roi);
    const roiTxt = fmtSignedPctCapped(pr.roi);
    const prob = clamp(pr.prob, 0, 1);
    const probTxt = Math.round(prob * 100) + '%';
    const probNote = prob >= 0.65 ? '胜率占优' : prob >= 0.52 ? '略占优势' : prob >= 0.42 ? '多空胶着' : '胜率偏低';
    const scenarios = [
      { cls: 'opt', label: '乐观情景', sigma: '+1σ', price: pr.optimisticPrice, roi: pr.optRoi },
      { cls: 'base', label: '基准预期', sigma: 'P50', price: pr.expectedPrice, roi: pr.baseRoi },
      { cls: 'caut', label: '谨慎情景', sigma: '-1σ', price: pr.cautiousPrice, roi: pr.cautRoi }
    ];
    const tips = buildRiskTips(pr);

    return `<div class="result-top">
      <div>
        <p class="result-label">预计收益 <span>·</span> <b>${esc(item.name)}</b> <span class="model-tag">${pr.days}D 持有${pr.isReal ? ' · 真实采样' : ''}</span></p>
        <div class="result-profit ${profitCls}"><span class="sign">${sign}</span><span class="num">${amt.num}</span><span class="unit">${unitLabel}</span></div>
        <p class="result-sub">预计价值 <b>${fmtCompact(pr.expectedValue)}</b> · 投入成本 <b>${fmtCompact(pr.cost)}</b> 柯恩币</p>
      </div>
      <div class="result-badges">
        <span class="risk-pill risk-${pr.risk.key}">${pr.risk.label} · ${pr.riskScore}/100</span>
        <span class="roi-badge">收益率 <b class="${roiCls}">${roiTxt}</b></span>
      </div>
    </div>
    <div class="result-metrics">
      <div class="result-metric"><span>盈利概率</span><b>${probTxt}</b><em>${probNote}</em></div>
      <div class="result-metric"><span>基准目标价</span><b>${fmtNum(pr.expectedPrice)}<small>/${item.unit}</small></b><em>较现价 ${fmtSignedPct(pr.baseVsNow)}</em></div>
      <div class="result-metric"><span>持有期波动</span><b>±${(pr.sigma * 100).toFixed(1)}%</b><em>1σ 区间 · ${pr.days} 天</em></div>
    </div>
    <div class="result-block">
      <div class="result-block-head">
        <h4>持有期价格情景区间 <span>FAN CHART</span></h4>
        <div class="fan-legend"><span><i></i>基准预期</span><span><i class="band"></i>±1σ 区间</span><span><i class="cost"></i>买入成本</span></div>
      </div>
      <div class="fan-chart" id="fanChart"></div>
    </div>
    <div class="result-block">
      <div class="result-block-head"><h4>三档情景测算 <span>SCENARIOS</span></h4></div>
      <div class="scenario-grid">
        ${scenarios.map(s => `<div class="scenario ${s.cls}">
          <div class="scenario-top"><b>${s.label}</b><span>${s.sigma}</span></div>
          <div class="scenario-price">${fmtNum(s.price)}<small>/${item.unit}</small></div>
          <div class="scenario-roi"><b class="${pctClass(s.roi)}">${fmtSignedPctCapped(s.roi)}</b><span>总值 ${fmtCompact(s.price * pr.qty)}</span></div>
        </div>`).join('')}
      </div>
    </div>
    <div class="result-block">
      <div class="result-block-head"><h4>风险提示 <span>RISK NOTES</span></h4></div>
      <ul class="risk-list">
        ${tips.map(t => `<li class="risk-tip ${t.level}"><span class="tip-ico">${icon(t.icon)}</span><div><b>${t.title}</b><p>${t.text}</p></div></li>`).join('')}
      </ul>
    </div>
    <p class="calc-disclaimer">${icon('i-info')}<span>${pr.isReal
      ? `市场价与采样历史来自 KamonaStats，联系人价为演示参考；真实采样历史已累计 ${pr.historyDays.toFixed(1)} 天。模型不含版本更新、活动、限购与流动性冲击，不构成投资建议。`
      : '当前物品暂无实时采样，估算基于演示行情与统计模型；不含版本更新、活动、限购与流动性冲击，不构成投资建议。'}</span></p>`;
  }

  function drawFanChart(pr) {
    const host = document.getElementById('fanChart');
    if (!host || !pr) return;
    const W = Math.max(260, Math.round(host.clientWidth || 520));
    const H = Math.max(150, Math.round(host.clientHeight || 200));
    const padL = 8, padR = 56, padT = 14, padB = 24;
    const innerW = Math.max(60, W - padL - padR);
    const innerH = Math.max(60, H - padT - padB);

    const p0 = pr.p, up = pr.optimisticPrice, lo = pr.cautiousPrice, cp = pr.buyPrice;
    const rawLo = Math.min(p0, lo);
    const rawHi = Math.max(p0, up);
    const showCost = cp >= rawLo * 0.72 && cp <= rawHi * 1.38;
    let mn = rawLo, mx = rawHi;
    if (showCost) { mn = Math.min(mn, cp); mx = Math.max(mx, cp); }
    const span = mx - mn || Math.max(1, mx * 0.02);
    mn -= span * 0.07;
    mx += span * 0.07;

    const xOf = f => padL + f * innerW;
    const yOf = v => padT + ((mx - v) / (mx - mn)) * innerH;

    const N = 14;
    const upper = [], lower = [], base = [];
    const ln0 = Math.log(p0), lnE = Math.log(pr.expectedPrice);
    for (let k = 0; k <= N; k++) {
      const f = k / N;
      const mean = ln0 + (lnE - ln0) * f;
      const sd = pr.sigma * Math.sqrt(f);
      upper.push([xOf(f), yOf(Math.exp(mean + sd))]);
      lower.push([xOf(f), yOf(Math.exp(mean - sd))]);
      base.push([xOf(f), yOf(Math.exp(mean))]);
    }
    const lineFrom = arr => arr.map((pt, i) => `${i ? 'L' : 'M'}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ');
    const bandPath = `${lineFrom(upper)} ${lower.slice().reverse().map(pt => `L${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ')} Z`;

    let grid = '';
    for (let g = 0; g < 5; g++) {
      const f = g / 4;
      const val = mx - (mx - mn) * f;
      const y = yOf(val);
      grid += `<line class="fan-grid" x1="${padL}" y1="${y.toFixed(1)}" x2="${(padL + innerW).toFixed(1)}" y2="${y.toFixed(1)}"/><text class="fan-axis" x="${(padL + innerW + 8).toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${fmtAxis(val)}</text>`;
    }

    let xLabels = '';
    for (let k = 0; k <= 4; k++) {
      const f = k / 4;
      const anchor = k === 0 ? 'start' : k === 4 ? 'end' : 'middle';
      xLabels += `<text class="fan-axis" x="${xOf(f).toFixed(1)}" y="${H - 5}" text-anchor="${anchor}">${fmtHorizon(pr.days * f, pr.days)}</text>`;
    }

    let costHtml = '';
    if (showCost) {
      const yc = yOf(cp);
      const ly = yc - padT < 12 ? yc + 13 : yc - 6;
      costHtml = `<line class="fan-cost" x1="${padL}" y1="${yc.toFixed(1)}" x2="${(padL + innerW).toFixed(1)}" y2="${yc.toFixed(1)}"/><text class="fan-cost-label" x="${padL + 2}" y="${ly.toFixed(1)}">成本 ${fmtAxis(cp)}</text>`;
    }

    const endX = xOf(1).toFixed(1);
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="持有 ${pr.days} 天的价格情景区间：基准 ${fmtNum(pr.expectedPrice)}，乐观 ${fmtNum(pr.optimisticPrice)}，谨慎 ${fmtNum(pr.cautiousPrice)}">
      ${grid}${xLabels}
      <path class="fan-band" d="${bandPath}"/>
      <path class="fan-upper" d="${lineFrom(upper)}"/>
      <path class="fan-lower" d="${lineFrom(lower)}"/>
      ${costHtml}
      <path class="fan-base" d="${lineFrom(base)}"/>
      <circle class="fan-start" cx="${xOf(0).toFixed(1)}" cy="${yOf(p0).toFixed(1)}" r="4"/>
      <circle class="fan-dot-opt" cx="${endX}" cy="${upper[N][1].toFixed(1)}" r="4"/>
      <circle class="fan-dot-base" cx="${endX}" cy="${base[N][1].toFixed(1)}" r="4.5"/>
      <circle class="fan-dot-caut" cx="${endX}" cy="${lower[N][1].toFixed(1)}" r="4"/>
    </svg>`;
  }

  function renderEstimateResult(est, animate) {
    if (!est.valid) {
      state.lastProjection = null;
      const hasErr = !!(est.priceErr || est.qtyErr);
      let hint;
      if (est.priceErr || est.qtyErr) hint = est.priceErr || est.qtyErr;
      else if (est.priceRaw === '' && est.qtyRaw === '') hint = '在左侧填写买入价格和数量，估算结果会实时出现在这里。';
      else if (est.priceRaw === '') hint = '还差一个买入价格，输入后会自动开始估算。';
      else hint = '还差一个买入数量，输入后会自动开始估算。';
      els.calcResult.innerHTML = `<div class="calc-empty ${animate ? 'shake' : ''}">
        <div class="empty-ico" aria-hidden="true">${icon('i-calc')}</div>
        <h3>${hasErr ? '参数需要修正' : '等待输入参数'}</h3>
        <p>${esc(hint)}</p>
      </div>`;
      return;
    }

    const pr = computeProjection(est.item, est.buyPrice, est.qty, est.days);
    state.lastProjection = pr;
    els.calcResult.innerHTML = resultHTML(pr);
    drawFanChart(pr);
    if (animate) {
      els.calcResult.classList.remove('result-updated');
      void els.calcResult.offsetWidth;
      els.calcResult.classList.add('result-updated');
    }
  }

  /* =========================================================
     9b. 弹药买入机会分析（实时预算分配）
     ========================================================= */
  function readAdvisorParams() {
    const budgetRaw = String(els.advBudget.value).trim();
    const budget = Number(budgetRaw);
    let err = '';
    if (!budgetRaw) err = '请输入可用预算';
    else if (!Number.isFinite(budget) || budget <= 0) err = '预算需为大于 0 的数字';
    else if (budget < 1000) err = '预算至少 1,000 柯恩币';
    else if (budget > 1e10) err = '预算不能超过 100 亿柯恩币';
    els.advBudgetError.textContent = err;
    els.advBudgetError.hidden = !err;
    els.advBudget.classList.toggle('is-invalid', !!err);
    return {
      valid: !err, budget,
      days: clamp(Number(els.advDays.value) || 7, 1, 90),
      mode: els.advMode.value || 'balanced',
      realOnly: !!els.advRealOnly.checked
    };
  }

  function computeAdvisor(cfg) {
    const lambda = cfg.mode === 'profit' ? 0.55 : cfg.mode === 'safe' ? 2.2 : 1.15;
    const pool = ITEMS.filter(item => item.cat === 'ammo' && item.price > 0 && (!cfg.realOnly || item.real));
    const candidates = [];

    for (const item of pool) {
      const pr = computeProjection(item, item.price, 1, cfg.days);
      // 均值-方差效用：预期收益扣除波动风险惩罚；短真实历史再打折
      const penalty = 0.5 * lambda * pr.sigma * pr.sigma;
      const histConf = item.real ? clamp((item.historyDays || 1) / 3, 0.55, 1) : 0.6;
      const edge = (pr.baseRoi - penalty) * histConf;
      candidates.push({ item, pr, edge, score: edge * 100 });
    }

    candidates.sort((a, b) => b.edge - a.edge || b.pr.prob - a.pr.prob);
    const viable = candidates.filter(c => c.edge > 0 && c.pr.expectedPrice > c.item.price);
    if (!viable.length) return { cfg, picks: [], totalCost: 0, totalProfit: 0, totalRoi: 0, prob: 0, riskScore: 60, candidates };

    // 按「风险调整收益 / 波动」分配权重，单品上限 45%，最多 3 件
    const top = viable.slice(0, 3);
    const rawW = top.map(c => Math.max(0.02, c.edge) / Math.max(c.pr.sigma, 0.03));
    const wSum = rawW.reduce((a, b) => a + b, 0);
    const weights = rawW.map(w => clamp(w / wSum, 0, 0.45));
    const wTotal = weights.reduce((a, b) => a + b, 0) || 1;

    let spent = 0;
    const picks = top.map((c, i) => {
      const share = cfg.budget * (weights[i] / wTotal);
      let qty = Math.floor(share / c.item.price / c.item.tick) * c.item.tick;
      if (qty <= 0) qty = c.item.tick;
      // 不超预算（最后一档若超出则缩减到可买整数倍）
      const maxAfford = Math.floor((cfg.budget - spent) / c.item.price / c.item.tick) * c.item.tick;
      qty = Math.min(qty, Math.max(0, maxAfford));
      const cost = qty * c.item.price;
      spent += cost;
      const profit = c.pr.baseRoi * cost;
      const reasonParts = [];
      if (Math.abs(c.pr.r24) >= 0.005) reasonParts.push(`24H ${fmtSignedPct(c.pr.r24)}`);
      if (Math.abs(c.pr.r7) >= 0.01) reasonParts.push(`7日 ${fmtSignedPct(c.pr.r7)}`);
      reasonParts.push(`日均波动 ${(c.pr.volDaily * 100).toFixed(2)}%`);
      if (c.item.real) reasonParts.push(`真实采样 ${c.pr.historyDays.toFixed(1)} 天`);
      else reasonParts.push('演示行情');
      return {
        item: c.item, pr: c.pr, qty, cost, profit, roi: c.pr.baseRoi,
        prob: c.pr.prob, risk: c.pr.risk, edge: c.edge,
        reason: reasonParts.join(' · ')
      };
    }).filter(x => x.qty > 0);

    const totalCost = picks.reduce((a, x) => a + x.cost, 0);
    const totalProfit = picks.reduce((a, x) => a + x.profit, 0);
    const totalRoi = totalCost > 0 ? totalProfit / totalCost : 0;
    const prob = picks.length ? picks.reduce((a, x) => a + x.prob * x.cost, 0) / totalCost : 0;
    const riskScore = picks.length ? Math.round(picks.reduce((a, x) => a + x.pr.riskScore * x.cost, 0) / totalCost) : 60;
    return { cfg, picks, totalCost, totalProfit, totalRoi, prob, riskScore, candidates };
  }

  function renderAdvisor() {
    if (!els.advisorBody) return;
    const cfg = readAdvisorParams();
    if (!cfg.valid) {
      els.advisorBody.innerHTML = `<div class="adv-empty"><b>等待输入有效预算</b><p>输入可用柯恩币预算后，将自动按实时行情给出子弹买入组合与数量。</p></div>`;
      return;
    }

    const res = computeAdvisor(cfg);
    const stamp = state.live.endpoint ? '实时采样 · 每 15 秒同步重算' : '采样快照 · 每 15 秒重算';
    els.advisorStamp.textContent = stamp;

    if (!res.picks.length) {
      els.advisorBody.innerHTML = `<div class="adv-empty"><b>当前没有明显正期望的子弹</b><p>按 ${cfg.days} 天持有期与「${cfg.mode === 'profit' ? '收益优先' : cfg.mode === 'safe' ? '稳健优先' : '均衡'}」偏好，现有采样价扣除波动风险后暂无划算标的。可缩短持有天数、调整策略或稍后等待新采样。</p></div>`;
      return;
    }

    const riskLabel = res.riskScore <= 38 ? '低风险' : res.riskScore <= 62 ? '中等风险' : '高风险';
    const riskCls = res.riskScore <= 38 ? 'down' : res.riskScore <= 62 ? '' : 'up';
    const summary = `<div class="adv-summary">
      <div class="adv-kpi is-primary ${res.totalProfit >= 0 ? 'up' : 'down'}"><small>预计总收益（${cfg.days} 天）</small><b>${res.totalProfit >= 0 ? '+' : ''}${fmtCompact(res.totalProfit)}</b></div>
      <div class="adv-kpi ${res.totalRoi >= 0 ? 'up' : 'down'}"><small>组合预期收益率</small><b>${fmtSignedPct(res.totalRoi)}</b></div>
      <div class="adv-kpi"><small>建议投入 / 预算</small><b>${fmtCompact(res.totalCost)}<small>/ ${fmtCompact(cfg.budget)}</small></b></div>
      <div class="adv-kpi"><small>盈利概率 · 风险</small><b>${(res.prob * 100).toFixed(0)}%<small> · <span class="${riskCls}">${riskLabel}</span></small></b></div>
    </div>`;

    const cards = res.picks.map((x, i) => `
      <article class="adv-card">
        <div class="adv-card-top">
          <span class="adv-rank">${i + 1}</span>
          <span class="adv-card-name" title="${esc(x.item.name)}">${esc(x.item.name)}</span>
          <span class="prov-inline ${x.item.real ? 'is-real' : ''}">${x.item.real ? '采样' : '演示'}</span>
        </div>
        <div class="adv-card-price">现价 <b>${fmtNum(x.item.price)}</b> /${x.item.unit} <span class="${pctClass(x.pr.r24)}">${fmtSignedPct(x.pr.r24)} 24H</span></div>
        <div class="adv-card-profit"><span>预计收益（${cfg.days} 天）</span><b class="${pctClass(x.profit)}">${x.profit >= 0 ? '+' : ''}${fmtCompact(x.profit)}</b></div>
        <div class="adv-card-meta">
          <span>建议买 <b>${fmtNum(x.qty)} ${x.item.unit}</b></span>
          <span>投入 <b>${fmtCompact(x.cost)}</b></span>
          <span>收益率 <b class="${pctClass(x.roi)}">${fmtSignedPct(x.roi)}</b></span>
          <span>盈利概率 <b>${(x.prob * 100).toFixed(0)}%</b></span>
          <span class="${x.risk.key === 'high' ? 'up' : x.risk.key === 'low' ? 'down' : ''}">${x.risk.label}</span>
        </div>
        <p class="adv-card-reason">${esc(x.reason)}</p>
        <button type="button" class="btn btn-ghost" data-adv-use="${esc(x.item.id)}" data-adv-qty="${x.qty}" data-adv-days="${cfg.days}">带入估算器复核</button>
      </article>`).join('');

    const rows = res.candidates.slice(0, 10).map((c, i) => {
      const alloc = res.picks.find(x => x.item.id === c.item.id);
      return `<tr>
        <td class="rank">${i + 1}</td>
        <td class="name">${esc(c.item.name)} <span class="prov-inline ${c.item.real ? 'is-real' : ''}">${c.item.real ? '采样' : '演示'}</span></td>
        <td class="num">${fmtNum(c.item.price)}</td>
        <td class="num ${pctClass(c.pr.r24)}">${fmtSignedPct(c.pr.r24)}</td>
        <td class="num">${(c.pr.volDaily * 100).toFixed(2)}%</td>
        <td class="num ${pctClass(c.pr.baseRoi)}">${fmtSignedPct(c.pr.baseRoi)}</td>
        <td class="num">${alloc ? fmtNum(alloc.qty) + ' ' + c.item.unit : '—'}</td>
        <td class="num ${pctClass(c.edge)}">${fmtSignedPct(c.edge)}</td>
        <td class="num"><button type="button" class="btn btn-ghost" data-adv-use="${esc(c.item.id)}" data-adv-qty="${alloc ? alloc.qty : c.item.qty}" data-adv-days="${cfg.days}">估算</button></td>
      </tr>`;
    }).join('');

    els.advisorBody.innerHTML = `
      ${summary}
      <div class="adv-head"><h3>优先买入组合（预算内最优分配）</h3><span>收益 = 风险调整后期望值 · 单品上限 45% 预算</span></div>
      <div class="adv-picks">${cards}</div>
      <div class="adv-head"><h3>子弹机会排行 Top 10</h3><span>按风险调整后边际收益排序 · 数量为预算内建议值</span></div>
      <div class="adv-table-wrap"><table class="adv-table">
        <thead><tr><th>#</th><th>子弹</th><th class="num">现价</th><th class="num">24H</th><th class="num">日均波动</th><th class="num">${cfg.days}日预期涨幅</th><th class="num">建议数量</th><th class="num">风险调整分</th><th class="num">操作</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="adv-note">${icon('i-info')}<span>测算基于实时采样价、历史动量与均值回归模型，未计入版本更新、活动、限购与流动性冲击；联系人价为演示参考，组合按市场价建仓。预期收益并非保证，不构成投资建议。</span></p>`;
  }

  function applyAdvisorToEstimator(id, qty, days) {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    setupEstimatorForItem(id, { resetPrice: false, resetQty: false, resetDays: false });
    els.estBuyPrice.value = String(item.price);
    els.estQty.value = String(Math.max(1, Number(qty) || item.qty));
    els.estDays.value = String(clamp(Number(days) || 7, 1, 90));
    updateDaysUI();
    refreshEstimatorAfterInput();
    document.getElementById('estimator').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    showToast(`已带入 ${item.name} · ${els.estQty.value} ${item.unit}`, 'i-calc');
  }

  function bindAdvisor() {
    if (!els.advisorForm) return;
    els.advisorForm.addEventListener('submit', e => { e.preventDefault(); renderAdvisor(); });
    [els.advBudget, els.advDays, els.advMode, els.advRealOnly].forEach(el => {
      if (el) el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', renderAdvisor);
    });
    els.advisorBody.addEventListener('click', e => {
      const btn = e.target.closest('[data-adv-use]');
      if (btn) applyAdvisorToEstimator(btn.dataset.advUse, btn.dataset.advQty, btn.dataset.advDays);
    });
  }

  function bindEstimator() {
    els.estItem.addEventListener('change', () => {
      setupEstimatorForItem(els.estItem.value, { resetPrice: true, resetQty: true, resetDays: false });
    });

    els.estBuyPrice.addEventListener('input', refreshEstimatorAfterInput);
    els.estQty.addEventListener('input', refreshEstimatorAfterInput);

    els.estDays.addEventListener('input', () => {
      updateDaysUI();
      refreshEstimatorAfterInput();
    });

    els.priceChips.addEventListener('click', e => {
      const btn = e.target.closest('[data-price-chip]');
      if (!btn) return;
      const item = getEstItem();
      const v = btn.dataset.priceChip === 'market' ? item.price : item.contactPrice;
      if (v == null) return;
      els.estBuyPrice.value = String(v);
      refreshEstimatorAfterInput();
    });

    els.qtyChips.addEventListener('click', e => {
      const btn = e.target.closest('[data-qty-chip]');
      if (!btn) return;
      els.estQty.value = btn.dataset.qtyChip;
      refreshEstimatorAfterInput();
    });

    els.qtyStepper.addEventListener('click', e => {
      const btn = e.target.closest('[data-qty-step]');
      if (!btn) return;
      const item = getEstItem();
      const dir = Number(btn.dataset.qtyStep) || 0;
      const step = item.cat === 'ammo' ? (item.price < 1000 ? 30 : 10) : 1;
      const cur = Number(els.estQty.value);
      const base = Number.isFinite(cur) && els.estQty.value !== '' ? Math.round(cur) : item.qty;
      els.estQty.value = String(clamp(base + dir * step, 1, 99999));
      refreshEstimatorAfterInput();
    });

    els.daysChips.addEventListener('click', e => {
      const btn = e.target.closest('[data-days]');
      if (!btn) return;
      els.estDays.value = btn.dataset.days;
      updateDaysUI();
      refreshEstimatorAfterInput();
    });

    els.calcForm.addEventListener('submit', e => {
      e.preventDefault();
      const est = readEstimate(true);
      if (!est.valid) {
        renderEstimateResult(est, true);
        if (est.priceErr) els.estBuyPrice.focus();
        else if (est.qtyErr) els.estQty.focus();
        showToast('请先检查买入价格与数量', 'i-alert');
        return;
      }
      updateChipStates(est);
      updateCostPreview(est);
      renderEstimateResult(est, true);
      showToast('估算已更新', 'i-check');
      if (window.matchMedia('(max-width: 980px)').matches) scrollToEl(els.calcResult, 82);
    });

    els.calcReset.addEventListener('click', () => {
      setupEstimatorForItem(els.estItem.value, { resetPrice: true, resetQty: true, resetDays: true });
      showToast('估算参数已重置', 'i-refresh');
    });
  }

  /* =========================================================
     12. 刷新、倒计时与启动
     ========================================================= */
  const RING_C = 2 * Math.PI * 19;

  function updateSyncLabels() {
    els.lastUpdate.textContent = fmtTime(state.lastUpdatedAt);
    els.syncSeq.textContent = '#' + String(state.refreshCount + 1).padStart(3, '0');
    renderLiveStatus();
  }

  function frame() {
    const now = Date.now();
    const remaining = state.nextRefreshAt - now;
    const progress = clamp(1 - remaining / TICK_MS, 0, 1);
    els.ringFg.style.strokeDashoffset = (RING_C * (1 - progress)).toFixed(2);
    const sec = Math.max(0, Math.ceil(remaining / 1000));
    if (sec !== state._lastSec) {
      state._lastSec = sec;
      els.countdownNum.textContent = String(sec);
      els.countdownText.textContent = `${sec}s`;
    }
    if (remaining <= 0) {
      performRefresh('auto');
      state._lastSec = -1;
    }
    window.requestAnimationFrame(frame);
  }

  function setupFiltersOptions() {
    els.sourceFilter.innerHTML = '<option value="all">全部来源</option>' +
      SOURCE_ORDER.map(k => `<option value="${k}">${SOURCES[k].label}</option>`).join('');
    els.sortSelect.innerHTML = SORT_OPTIONS.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
    els.estItem.innerHTML = CATEGORY_ORDER.map(c => `<optgroup label="${CATEGORIES[c].label}">` +
      ITEMS.filter(i => i.cat === c).map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join('') +
      '</optgroup>').join('');
    els.heroItemCount.textContent = String(ITEMS.length);
    els.sectionCount.textContent = `${ITEMS.length} 种物品 · ${SOURCE_ORDER.length} 个来源`;
  }

  function updateActiveNav() {
    const ids = ['overview', 'watchlist', 'market', 'estimator', 'advisor'];
    let active = 'overview';
    const trigger = 150;
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= trigger) active = id;
    }
    $$('.nav-link').forEach(a => a.classList.toggle('is-active', a.dataset.nav === active));
    if (els.backTop) els.backTop.hidden = window.scrollY < 680;
  }

  function syncPlaceholder() {
    if (!els.searchInput) return;
    const w = window.innerWidth;
    const ph = w <= 350 ? '搜索物品' : w <= 680 ? '搜索物品/来源' : '搜索物品 / 口径 / 来源';
    els.searchInput.setAttribute('placeholder', ph);
  }

  function bindStaticEvents() {
    els.refreshBtn.addEventListener('click', () => performRefresh('manual', { silent: state.live.endpoint }));
    els.refreshBtn.addEventListener('animationend', () => els.refreshBtn.classList.remove('is-spinning'));

    els.rangeTabs.addEventListener('click', e => {
      const btn = e.target.closest('[data-range]');
      if (!btn || btn.dataset.range === state.range) return;
      state.range = btn.dataset.range;
      renderChart();
    });

    els.chartStar.addEventListener('click', () => toggleWatch(state.selectedId, 'chart'));

    [els.kpiTop, els.kpiBottom, els.kpiContact].forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.kpiItem;
        if (id) selectItem(id, { scroll: true, range: '24h' });
      });
    });

    els.watchList.addEventListener('click', e => {
      const star = e.target.closest('[data-watch-toggle]');
      if (star) { toggleWatch(star.dataset.watchToggle, 'watch'); return; }
      if (e.target.closest('[data-watch-suggest]')) { addPopularWatch(); return; }
      const main = e.target.closest('[data-select-item]');
      if (main) selectItem(main.dataset.selectItem, { scroll: true });
    });

    bindChartPointer();
    bindSearch();
    bindTable();
    bindEstimator();
    bindAdvisor();
    syncPlaceholder();

    els.backTop = $('#backTop');
    if (els.backTop) {
      els.backTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    window.addEventListener('scroll', () => {
      if (navRaf) return;
      navRaf = window.requestAnimationFrame(() => { navRaf = 0; updateActiveNav(); });
    }, { passive: true });

    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        syncPlaceholder();
        const size = pageSize();
        if (size !== state._lastPageSize) {
          state._lastPageSize = size;
          state.page = 1;
          renderTable();
        }
        if (state.lastProjection) drawFanChart(state.lastProjection);
      }, 140);
    });

    if ('ResizeObserver' in window) {
      let rafId = 0, lastW = -1, lastH = -1;
      const ro = new ResizeObserver(() => {
        const w = els.chartSvgWrap.clientWidth, h = els.chartSvgWrap.clientHeight;
        if (!w || !h || (w === lastW && h === lastH)) return;
        lastW = w; lastH = h;
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(() => { rafId = 0; renderChart(); });
      });
      ro.observe(els.chartSvgWrap);
    }
  }

  function cacheEls() {
    els = {
      searchBox: $('#searchBox'),
      searchInput: $('#searchInput'),
      searchClear: $('#searchClear'),
      searchPanel: $('#searchPanel'),
      watchCountTop: $('#watchCountTop'),
      tickerTrack: $('#tickerTrack'),
      ringFg: $('#ringFg'),
      countdownNum: $('#countdownNum'),
      countdownText: $('#countdownText'),
      lastUpdate: $('#lastUpdate'),
      syncSeq: $('#syncSeq'),
      refreshBtn: $('#refreshBtn'),
      dataBadge: $('#dataBadge'),
      heroItemCount: $('#heroItemCount'),
      heroMappedCount: $('#heroMappedCount'),
      syncMode: $('#syncMode'),
      syncSource: $('#syncSource'),
      kpiSentiment: $('#kpiSentiment'),
      kpiTop: $('#kpiTop'),
      kpiBottom: $('#kpiBottom'),
      kpiContact: $('#kpiContact'),
      chartCard: $('#chartCard'),
      chartIcon: $('#chartIcon'),
      chartName: $('#chartName'),
      chartSource: $('#chartSource'),
      chartSub: $('#chartSub'),
      chartProv: $('#chartProv'),
      chartPrice: $('#chartPrice'),
      chartUnit: $('#chartUnit'),
      chartRangePill: $('#chartRangePill'),
      chartRangeNote: $('#chartRangeNote'),
      chartTickPill: $('#chartTickPill'),
      chartCanvas: $('#chartCanvas'),
      chartSvgWrap: $('#chartSvgWrap'),
      chartTooltip: $('#chartTooltip'),
      chartStats: $('#chartStats'),
      contactLegend: $('#contactLegend'),
      contactLegendPrice: $('#contactLegendPrice'),
      chartStar: $('#chartStar'),
      rangeTabs: $('#rangeTabs'),
      watchlist: $('#watchlist'),
      watchCount: $('#watchCount'),
      watchAvg: $('#watchAvg'),
      watchSummary: $('#watchSummary'),
      watchList: $('#watchList'),
      watchInsight: $('#watchInsight'),
      marketSection: $('#market'),
      sectionCount: $('#sectionCount'),
      catTabs: $('#catTabs'),
      sourceFilter: $('#sourceFilter'),
      sortSelect: $('#sortSelect'),
      watchOnlyBtn: $('#watchOnlyBtn'),
      filterNotice: $('#filterNotice'),
      marketTable: $('#marketTable'),
      marketHead: $('#marketHead'),
      marketRows: $('#marketRows'),
      tableEmpty: $('#tableEmpty'),
      tableEmptyText: $('#tableEmptyText'),
      tableCount: $('#tableCount'),
      pager: $('#pager'),
      estSection: $('#estimator'),
      calcForm: $('#calcForm'),
      calcResult: $('#calcResult'),
      advisorForm: $('#advisorForm'),
      advisorBody: $('#advisorBody'),
      advisorStamp: $('#advisorStamp'),
      advBudget: $('#advBudget'),
      advBudgetError: $('#advBudgetError'),
      advDays: $('#advDays'),
      advMode: $('#advMode'),
      advRealOnly: $('#advRealOnly'),
      calcSubmit: $('#calcSubmit'),
      calcReset: $('#calcReset'),
      estItem: $('#estItem'),
      estItemIcon: $('#estItemIcon'),
      estItemMeta: $('#estItemMeta'),
      estBuyPrice: $('#estBuyPrice'),
      estQty: $('#estQty'),
      estDays: $('#estDays'),
      estPriceUnit: $('#estPriceUnit'),
      estQtyUnit: $('#estQtyUnit'),
      estQtyUnitLabel: $('#estQtyUnitLabel'),
      priceAffix: $('#priceAffix'),
      qtyStepper: $('#qtyStepper'),
      priceChips: $('#priceChips'),
      qtyChips: $('#qtyChips'),
      daysChips: $('#daysChips'),
      estPriceHint: $('#estPriceHint'),
      priceError: $('#priceError'),
      qtyError: $('#qtyError'),
      daysValue: $('#daysValue'),
      daysMood: $('#daysMood'),
      costPreview: $('#costPreview'),
      toastWrap: $('#toastWrap')
    };
  }

  function init() {
    cacheEls();
    initMarket(new Date());
    state.watchlist = loadWatchlist();
    state.selectedId = ITEM_MAP.has('ammo-m995') ? 'ammo-m995' : ITEMS[0].id;
    state.nextRefreshAt = Date.now() + TICK_MS;

    const snapshot = (typeof window !== 'undefined' && window.__KAMONA_SNAPSHOT__) || null;
    if (snapshot && snapshot.items) applyLivePayload(snapshot, { initial: true, mode: 'snapshot' });

    setupFiltersOptions();
    bindStaticEvents();
    els.ringFg.style.strokeDasharray = String(RING_C);
    els.ringFg.style.strokeDashoffset = '0';
    syncSearchControls();

    ITEMS.forEach(item => { if (!item.real && item.tickDelta !== 0) state.flashUntil[item.id] = Date.now() + 1100; });

    setupEstimatorForItem(state.selectedId, { resetPrice: true, resetQty: true, resetDays: true });
    refreshAllUI();
    updateActiveNav();
    window.requestAnimationFrame(frame);
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') probeLiveEndpoint();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

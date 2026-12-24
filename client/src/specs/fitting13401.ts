/**
 * GB/T 13401—2025 钢制对焊管件 技术规范 · 材料等级速查
 * 数据来源：assets/GBT13401-2025.pdf（带文字层）逐页提取 + layout 模式校对
 * 收录范围：
 *   5.2 管件材料等级代号说明（CF/AF/LF/SF 命名规则）
 *   表3 管件的力学性能（五类 46 个材料等级）
 *   表2 推荐的常用热处理方式
 *   表4 小尺寸试样的冲击吸收能量
 *   表B.1 管件常用的原材料（材料等级 → 管材/板材牌号与标准）
 * 说明：GB/T 13401 为技术规范（材料/制造/检验），不含弯头三通尺寸表；
 *       管件尺寸与公差按 8.2.2 执行 GB/T 12459 和/或合同规定。
 */

/** 材料类别 */
export type Fitting13401Cls = 'carbon' | 'alloy' | 'lowtemp' | 'austenite' | 'duplex';

export const F13401_CLS_LABEL: Record<Fitting13401Cls, string> = {
  carbon: '碳素钢',
  alloy: '合金钢',
  lowtemp: '低温用钢',
  austenite: '奥氏体不锈钢',
  duplex: '双相不锈钢',
};

/** 原材料条目（表B.1 管材 / 板材任一列） */
export interface F13401Raw {
  /** 牌号 / 统一数字代号 / 美标等级 */
  name: string;
  /** 标准编号（多个用顿号拼接） */
  std: string;
  /** 美标/Gr./P 系列等效（渲染时弱化标记） */
  en?: boolean;
}

/** 力学性能（表3） */
export interface F13401Mech {
  /** 抗拉强度 Rm/MPa */
  Rm: string;
  /** 下屈服强度 ReL 或规定非比例延伸强度 Rp0.2/MPa */
  ReL: string;
  /** 断后伸长率 A 纵向/%（不小于） */
  AL: string;
  /** 断后伸长率 A 横向/%（不小于；无要求时为 undefined） */
  AT?: string;
  /** 冲击试验温度 ℃（碳素钢/低温用钢） */
  impTemp?: string;
  /** 冲击吸收能量 KV2/J（3 个试样平均值，最小） */
  KV2?: string;
  /** 布氏硬度 HBW */
  HBW?: string;
}

export interface F13401Grade {
  no: number;
  /** 材料等级，如 CF415K / AF22G / LF450K3 / SF316L / SF2225 */
  name: string;
  cls: Fitting13401Cls;
  mech: F13401Mech;
  /** 表B.1 管材（未列时为空数组） */
  pipe: F13401Raw[];
  /** 表B.1 板材（未列时为空数组） */
  plate: F13401Raw[];
}

const g = (no: number, name: string, cls: Fitting13401Cls, mech: F13401Mech, pipe: F13401Raw[] = [], plate: F13401Raw[] = []): F13401Grade => ({
  no,
  name,
  cls,
  mech,
  pipe,
  plate,
});

/** GB/T 13401—2025 全部 46 个材料等级（表3 + 表B.1） */
export const F13401_GRADES: F13401Grade[] = [
  // ─────────── 碳素钢 CF ───────────
  g(1, 'CF370', 'carbon', { Rm: '370~550', ReL: '235', AL: '26', HBW: '≤160' }, [], [{ name: 'Q235B', std: 'GB/T700、GB/T3274' }]),
  g(2, 'CF415', 'carbon', { Rm: '415', ReL: '240', AL: '20', AT: '14', HBW: '≤197' }, [{ name: '20', std: 'GB/T3087、GB/T8163' }], [{ name: '20', std: 'GB/T711' }]),
  g(
    3,
    'CF415K',
    'carbon',
    { Rm: '415', ReL: '240', AL: '22', AT: '14', impTemp: '20', KV2: '27', HBW: '≤197' },
    [
      { name: '20', std: 'GB/T6479、GB/T9948' },
      { name: '20G', std: 'GB/T5310' },
      { name: 'L245 PSL2', std: 'GB/T9711' },
      { name: 'Gr.B', std: 'ASTM A106', en: true },
    ],
    [
      { name: 'Q245R', std: 'GB/T713.2' },
      { name: 'Q245PF', std: 'GB/T30060' },
      { name: 'Gr.60', std: 'ASTM A515、ASTM A516', en: true },
    ],
  ),
  g(
    4,
    'CF485',
    'carbon',
    { Rm: '485', ReL: '275', AL: '20', AT: '14', HBW: '≤197' },
    [{ name: 'Q345B', std: 'GB/T8163' }],
    [
      { name: '20Mn', std: 'GB/T711' },
      { name: 'Q345B', std: 'GB/T1591' },
    ],
  ),
  g(
    5,
    'CF485K',
    'carbon',
    { Rm: '485', ReL: '275', AL: '22', AT: '14', impTemp: '20', KV2: '27', HBW: '≤197' },
    [
      { name: '25MnG', std: 'GB/T5310' },
      { name: 'Q345B', std: 'GB/T6479' },
      { name: 'Gr.C', std: 'ASTM A106', en: true },
    ],
    [
      { name: 'Q345R', std: 'GB/T713.2' },
      { name: 'Gr.70', std: 'ASTM A515、ASTM A516', en: true },
    ],
  ),

  // ─────────── 合金钢 AF ───────────
  g(
    6,
    'AF11',
    'alloy',
    { Rm: '415', ReL: '205', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '12Cr1Mo', std: 'GB/T9948' },
      { name: 'P11', std: 'ASTM A335', en: true },
    ],
    [
      { name: '14Cr1MoR', std: 'GB/T713.2' },
      { name: '11', std: 'ASTM A387', en: true },
    ],
  ),
  g(
    7,
    'AF11G',
    'alloy',
    { Rm: '485', ReL: '275', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '12Cr1Mo', std: 'GB/T9948' },
      { name: 'P11', std: 'ASTM A335', en: true },
    ],
    [
      { name: '14Cr1MoR', std: 'GB/T713.2' },
      { name: '11', std: 'ASTM A387', en: true },
    ],
  ),
  g(
    8,
    'AF12',
    'alloy',
    { Rm: '415', ReL: '220', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '15CrMo', std: 'GB/T6479、GB/T9948' },
      { name: '15CrMoG', std: 'GB/T5310' },
      { name: 'P12', std: 'ASTM A335', en: true },
    ],
    [
      { name: '15CrMoR', std: 'GB/T713.2' },
      { name: '12', std: 'ASTM A387', en: true },
    ],
  ),
  g(
    9,
    'AF12G',
    'alloy',
    { Rm: '485', ReL: '275', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '15CrMo', std: 'GB/T6479、GB/T9948' },
      { name: '15CrMoG', std: 'GB/T5310' },
      { name: 'P12', std: 'ASTM A335', en: true },
    ],
    [
      { name: '15CrMoR', std: 'GB/T713.2' },
      { name: '12', std: 'ASTM A387', en: true },
    ],
  ),
  g(
    10,
    'AF14',
    'alloy',
    { Rm: '470', ReL: '255', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '12Cr1MoV', std: 'GB/T9948' },
      { name: '12Cr1MoVG', std: 'GB/T5310' },
    ],
    [{ name: '12Cr1MoVR', std: 'GB/T713.2' }],
  ),
  g(
    11,
    'AF22',
    'alloy',
    { Rm: '415', ReL: '205', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '12Cr2Mo', std: 'GB/T6479、GB/T9948' },
      { name: '12Cr2MoG', std: 'GB/T5310' },
      { name: 'P22', std: 'ASTM A335', en: true },
    ],
    [
      { name: '12Cr2Mo1R', std: 'GB/T713.2' },
      { name: '22', std: 'ASTM A387', en: true },
    ],
  ),
  g(
    12,
    'AF22G',
    'alloy',
    { Rm: '520', ReL: '310', AL: '22', AT: '14', HBW: '≤197' },
    [
      { name: '12Cr2Mo', std: 'GB/T6479、GB/T9948' },
      { name: '12Cr2MoG', std: 'GB/T5310' },
      { name: 'P22', std: 'ASTM A335', en: true },
    ],
    [
      { name: '12Cr2Mo1R', std: 'GB/T713.2' },
      { name: '22', std: 'ASTM A387', en: true },
    ],
  ),
  g(
    13,
    'AF36',
    'alloy',
    { Rm: '620', ReL: '440', AL: '15', HBW: '≤252' },
    [
      { name: '15Ni1MnMoNbCu', std: 'GB/T5310' },
      { name: 'P36', std: 'ASTM A335', en: true },
      { name: '15NiCuMoNb5-6-4', std: 'EN 10216-2', en: true },
    ],
    [{ name: '15NiCuMoNb5-6-4', std: 'EN 10028-2', en: true }],
  ),
  g(
    14,
    'AF36G',
    'alloy',
    { Rm: '660', ReL: '460', AL: '15', HBW: '≤252' },
    [
      { name: '15Ni1MnMoNbCu', std: 'GB/T5310' },
      { name: 'P36', std: 'ASTM A335', en: true },
      { name: '15NiCuMoNb5-6-4', std: 'EN 10216-2', en: true },
    ],
    [{ name: '15NiCuMoNb5-6-4', std: 'EN 10028-2', en: true }],
  ),
  g(
    15,
    'AF5',
    'alloy',
    { Rm: '415', ReL: '205', AL: '22', AT: '14', HBW: '≤217' },
    [
      { name: '12Cr5Mo', std: 'GB/T6479、GB/T9948' },
      { name: 'P5', std: 'ASTM A335', en: true },
    ],
    [{ name: '5', std: 'ASTM A387', en: true }],
  ),
  g(
    16,
    'AF5G',
    'alloy',
    { Rm: '520', ReL: '310', AL: '22', AT: '14', HBW: '≤217' },
    [
      { name: '12Cr5Mo', std: 'GB/T6479、GB/T9948' },
      { name: 'P5', std: 'ASTM A335', en: true },
    ],
    [{ name: '5', std: 'ASTM A387', en: true }],
  ),
  g(
    17,
    'AF9',
    'alloy',
    { Rm: '415', ReL: '205', AL: '22', AT: '14', HBW: '≤217' },
    [
      { name: '12Cr9Mo', std: 'GB/T9948' },
      { name: 'P9', std: 'ASTM A335', en: true },
    ],
    [{ name: '9', std: 'ASTM A387', en: true }],
  ),
  g(
    18,
    'AF9G',
    'alloy',
    { Rm: '520', ReL: '310', AL: '22', AT: '14', HBW: '≤217' },
    [
      { name: '12Cr9Mo', std: 'GB/T9948' },
      { name: 'P9', std: 'ASTM A335', en: true },
    ],
    [{ name: '9', std: 'ASTM A387', en: true }],
  ),
  g(
    19,
    'AF91',
    'alloy',
    { Rm: '585', ReL: '415', AL: '20', AT: '14', HBW: '≤250' },
    [
      { name: '10Cr9Mo1VNbN', std: 'GB/T5310' },
      { name: 'P91 Type1', std: 'ASTM A335', en: true },
    ],
    [{ name: '91 Type1', std: 'ASTM A387', en: true }],
  ),
  g(
    20,
    'AF91G',
    'alloy',
    { Rm: '620', ReL: '415', AL: '20', AT: '14', HBW: '≤250' },
    [{ name: 'P91 Type2', std: 'ASTM A335', en: true }],
    [{ name: '91 Type2', std: 'ASTM A387', en: true }],
  ),
  g(
    21,
    'AF92',
    'alloy',
    { Rm: '620', ReL: '440', AL: '20', AT: '13', HBW: '≤250' },
    [
      { name: '10Cr9MoW2VNbBN', std: 'GB/T5310' },
      { name: 'P92', std: 'ASTM A335', en: true },
    ],
    [{ name: '92', std: 'ASTM A1017', en: true }],
  ),

  // ─────────── 低温用钢 LF ───────────
  g(
    22,
    'LF415K1',
    'lowtemp',
    { Rm: '415~560', ReL: '240', AL: '22', impTemp: '-20', KV2: '18', HBW: '≤197' },
    [
      { name: '20', std: 'GB/T6479' },
      { name: '20G', std: 'GB/T5310' },
      { name: 'Gr.B', std: 'ASTM A106', en: true },
    ],
    [{ name: 'Q245R', std: 'GB/T713.2' }],
  ),
  g(
    23,
    'LF415K2',
    'lowtemp',
    { Rm: '415~585', ReL: '240', AL: '22', impTemp: '-46', KV2: '18', HBW: '≤197' },
    [
      { name: '10MnDG', std: 'GB/T18984' },
      { name: 'Gr.6', std: 'ASTM A333', en: true },
    ],
    [
      { name: 'Gr.60', std: 'ASTM A516', en: true },
      { name: 'Gr.65', std: 'ASTM A516', en: true },
    ],
  ),
  g(
    24,
    'LF485K2',
    'lowtemp',
    { Rm: '485~670', ReL: '260', AL: '21', impTemp: '-46', KV2: '18', HBW: '≤197' },
    [
      { name: '16MnDG', std: 'GB/T18984' },
      { name: 'Q345E', std: 'GB/T6479' },
    ],
    [
      { name: '16MnDR', std: 'GB/T713.3' },
      { name: 'Gr.70', std: 'ASTM A516', en: true },
    ],
  ),
  g(
    25,
    'LF450K3',
    'lowtemp',
    { Rm: '450~620', ReL: '240', AL: '22', impTemp: '-104', KV2: '18', HBW: '≤197' },
    [
      { name: '06Ni3MoDG', std: 'GB/T18984' },
      { name: 'Gr.3', std: 'ASTM A333', en: true },
    ],
    [
      { name: '08Ni3DR', std: 'GB/T713.4' },
      { name: 'Gr.D', std: 'ASTM A203', en: true },
      { name: 'Gr.E', std: 'ASTM A203', en: true },
    ],
  ),
  g(
    26,
    'LF680K4',
    'lowtemp',
    { Rm: '680~865', ReL: '515', AL: '16', impTemp: '-196', KV2: '34' },
    [
      { name: '06Ni9DG', std: 'GB/T18984' },
      { name: 'Gr.8', std: 'ASTM A333', en: true },
    ],
    [
      { name: '06Ni9DR', std: 'GB/T713.4' },
      { name: 'A353', std: 'ASTM A353', en: true },
    ],
  ),

  // ─────────── 奥氏体不锈钢 SF ───────────
  g(
    27,
    'SF304',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '06Cr19Ni10 / S30408', std: 'GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP304', std: 'ASTM A312', en: true },
    ],
    [
      { name: '06Cr19Ni10 / S30408', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '304', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    28,
    'SF304L',
    'austenite',
    { Rm: '485', ReL: '170', AL: '28', HBW: '≤201' },
    [
      { name: '022Cr19Ni10 / S30403', std: 'GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP304L', std: 'ASTM A312', en: true },
    ],
    [
      { name: '022Cr19Ni10 / S30403', std: 'GB/T3280、GB/T4237、GB/T713.7' },
      { name: '304L', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    29,
    'SF304H',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '07Cr19Ni10 / S30409', std: 'GB/T5310、GB/T9948、GB/T13296' },
      { name: 'TP304H', std: 'ASTM A312', en: true },
    ],
    [
      { name: '07Cr19Ni10 / S30409', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '304H', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    30,
    'SF310',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '06Cr25Ni20 / S31008', std: 'GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP310S', std: 'ASTM A312', en: true },
    ],
    [
      { name: '06Cr25Ni20 / S31008', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '310S', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    31,
    'SF316',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '06Cr17Ni12Mo2 / S31608', std: 'GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP316', std: 'ASTM A312', en: true },
    ],
    [
      { name: '06Cr17Ni12Mo2 / S31608', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '316', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    32,
    'SF316L',
    'austenite',
    { Rm: '485', ReL: '170', AL: '28', HBW: '≤201' },
    [
      { name: '022Cr17Ni12Mo2 / S31603', std: 'GB/T9948、GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP316L', std: 'ASTM A312', en: true },
    ],
    [
      { name: '022Cr17Ni12Mo2 / S31603', std: 'GB/T3280、GB/T4237、GB/T713.7' },
      { name: '316L', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    33,
    'SF316H',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '07Cr17Ni12Mo2 / S31609', std: 'GB/T13296、GB/T14976' },
      { name: 'TP316H', std: 'ASTM A312', en: true },
    ],
    [
      { name: '07Cr17Ni12Mo2 / S31609', std: 'GB/T713.7' },
      { name: '316H', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    34,
    'SF316Ti',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '06Cr17Ni12Mo2Ti / S31668', std: 'GB/T13296、GB/T14976' },
      { name: 'TP316Ti', std: 'ASTM A312', en: true },
    ],
    [
      { name: '06Cr17Ni12Mo2Ti / S31668', std: 'GB/T3280、GB/T4237、GB/T713.7' },
      { name: '316Ti', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    35,
    'SF317',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤217' },
    [
      { name: '06Cr19Ni13Mo3 / S31708', std: 'GB/T13296、GB/T14976' },
      { name: 'TP317', std: 'ASTM A312', en: true },
      { name: '317', std: 'ASTM A358', en: true },
    ],
    [
      { name: '06Cr19Ni13Mo3 / S31708', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '317', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    36,
    'SF317L',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤217' },
    [
      { name: '022Cr19Ni13Mo3 / S31703', std: 'GB/T13296、GB/T14976' },
      { name: 'TP317L', std: 'ASTM A312', en: true },
      { name: '317L', std: 'ASTM A358', en: true },
    ],
    [
      { name: '022Cr19Ni13Mo3 / S31703', std: 'GB/T3280、GB/T4237、GB/T713.7' },
      { name: '317L', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    37,
    'SF321',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '06Cr18Ni11Ti / S32168', std: 'GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP321', std: 'ASTM A312', en: true },
    ],
    [
      { name: '06Cr18Ni11Ti / S32168', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '321', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    38,
    'SF321H',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '07Cr19Ni11Ti / S32169', std: 'GB/T5310、GB/T9948、GB/T13296、GB/T14976' },
      { name: 'TP321H', std: 'ASTM A312', en: true },
    ],
    [
      { name: '07Cr19Ni11Ti / S32169', std: 'GB/T713.7' },
      { name: '321H', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    39,
    'SF347',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '06Cr18Ni11Nb / S34778', std: 'GB/T12771、GB/T13296、GB/T14976' },
      { name: 'TP347', std: 'ASTM A312', en: true },
    ],
    [
      { name: '06Cr18Ni11Nb / S34778', std: 'GB/T3280、GB/T4237、GB/T4238、GB/T713.7' },
      { name: '347', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    40,
    'SF347H',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: '07Cr18Ni11Nb / S34779', std: 'GB/T5310、GB/T9948、GB/T13296、GB/T14976' },
      { name: 'TP347H', std: 'ASTM A312', en: true },
    ],
    [
      { name: '07Cr18Ni11Nb / S34779', std: 'GB/T713.7' },
      { name: '347H', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    41,
    'SF348',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [
      { name: 'TP348', std: 'ASTM A312', en: true },
      { name: '348', std: 'ASTM A358', en: true },
    ],
    [{ name: '348', std: 'ASTM A240', en: true }],
  ),
  g(
    42,
    'SF348H',
    'austenite',
    { Rm: '515', ReL: '205', AL: '28', HBW: '≤201' },
    [{ name: 'TP348H', std: 'ASTM A312', en: true }],
    [{ name: '348H', std: 'ASTM A240', en: true }],
  ),

  // ─────────── 双相不锈钢 SF22xx ───────────
  g(
    43,
    'SF2225',
    'duplex',
    { Rm: '620', ReL: '450', AL: '20', HBW: '≤290' },
    [
      { name: '022Cr22Ni5Mo3N / S22253', std: 'GB/T21832.2、GB/T21833.2' },
      { name: 'S31803', std: 'ASTM A790', en: true },
    ],
    [
      { name: '022Cr22Ni5Mo3N / S22253', std: 'GB/T4237、GB/T713.7' },
      { name: 'S31803', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    44,
    'SF2205',
    'duplex',
    { Rm: '655', ReL: '450', AL: '20', HBW: '≤290' },
    [
      { name: '022Cr23Ni5Mo3N / S22053', std: 'GB/T21832.2、GB/T21833.2' },
      { name: 'S32205', std: 'ASTM A790', en: true },
    ],
    [
      { name: '022Cr23Ni5Mo3N / S22053', std: 'GB/T4237、GB/T713.7' },
      { name: 'S32205', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    45,
    'SF2507',
    'duplex',
    { Rm: '800', ReL: '550', AL: '15', HBW: '≤310' },
    [
      { name: '022Cr25Ni7Mo4N / S25073', std: 'GB/T21832.2、GB/T21833.2' },
      { name: 'S32750', std: 'ASTM A790', en: true },
    ],
    [
      { name: '022Cr25Ni7Mo4N / S25073', std: 'GB/T4237、GB/T713.7' },
      { name: 'S32750', std: 'ASTM A240', en: true },
    ],
  ),
  g(
    46,
    'SF2760',
    'duplex',
    { Rm: '750', ReL: '550', AL: '25', HBW: '≤270' },
    [
      { name: '022Cr25Ni7Mo4WCuN / S27603', std: 'GB/T21832、GB/T21833' },
      { name: 'S32760', std: 'ASTM A790、ASTM A928', en: true },
    ],
    [
      { name: '022Cr25Ni7Mo4WCuN / S27603', std: 'GB/T3280、GB/T4237、GB/T713.7' },
      { name: 'S32760', std: 'ASTM A240', en: true },
    ],
  ),
]

/** 表2 推荐的常用热处理方式（材料等级 → 冷成形 / 热成形） */
export interface F13401Heat {
  /** 覆盖的材料等级（逗号分隔或"全体"） */
  grades: string;
  cold: string;
  hot: string;
}

export const F13401_HEAT: F13401Heat[] = [
  { grades: 'CF370、CF415、CF415K', cold: '正火或退火', hot: '正火' },
  { grades: 'CF485、CF485K', cold: '正火或正火+回火', hot: '正火或正火+回火' },
  { grades: 'AF11、AF11G、AF12、AF12G、AF14、AF22、AF22G、AF5、AF5G、AF9、AF9G', cold: '退火或正火+回火', hot: '退火或正火+回火' },
  { grades: 'AF36、AF91、AF91G、AF92', cold: '正火+回火', hot: '正火+回火' },
  { grades: 'AF36G', cold: '正火+回火或淬火+回火', hot: '正火+回火或淬火+回火' },
  { grades: 'LF415K1、LF415K2、LF485K2', cold: '正火或正火+回火', hot: '正火或正火+回火' },
  { grades: 'LF450K3', cold: '正火、正火+回火或淬火+回火', hot: '正火、正火+回火或淬火+回火' },
  { grades: 'LF680K4', cold: '正火+回火或淬火+回火', hot: '正火+回火或淬火+回火' },
  { grades: 'SF304~SF348H 全部奥氏体不锈钢', cold: '固溶处理', hot: '固溶处理' },
  { grades: 'SF2225、SF2205、SF2507、SF2760', cold: '固溶处理', hot: '固溶处理' },
];

/** 表4 小尺寸试样的冲击吸收能量（3 个试样平均值，最小） */
export const F13401_IMPACT_TABLE = [
  { size: '10 × 10（标准试样）', kv: ['18', '27', '34'] },
  { size: '10 × 7.5', kv: ['14', '21', '29'] },
  { size: '10 × 5', kv: ['9', '15', '23'] },
  { size: '10 × 2.5', kv: ['5', '8', '11'] },
];

/** 5.2 管件材料等级代号说明 */
export const F13401_CODE_RULES: { prefix: string; full: string; note: string }[] = [
  { prefix: 'CF', full: 'carbon steel fitting（碳素钢管件）', note: '后接数字为管件的最低抗拉强度；后缀 K 代表需保证 20 ℃ 时冲击试验合格（如 CF415K）' },
  { prefix: 'AF', full: 'alloy steel fitting（合金钢管件）', note: '后接数字采用行业内熟悉特征数字；后缀 G 代表具有较高拉伸性能（如 AF22G）' },
  { prefix: 'LF', full: 'low temperature steel fitting（低温用钢管件）', note: '后接数字为最低抗拉强度；后缀 K1/K2/K3/K4 分别代表最低使用温度 -20 ℃ / -46 ℃ / -104 ℃ / -196 ℃' },
  { prefix: 'SF', full: 'stainless steel fitting（不锈钢管件）', note: '后接数字采用行业内熟悉特征数字；后缀 L、H 分别代表较低、较高碳含量；后缀化学元素符号表示含量有限定' },
];
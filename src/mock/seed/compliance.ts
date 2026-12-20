import type { ComplianceItem, ComplianceLevel, ComplianceRule, CountryCode } from '@/types';

/**
 * 合规知识库（示例数据）
 * 仅用于产品演示，不构成法律或合规建议；正式使用需以官方最新法规为准。
 */
const ci = (
  code: string,
  name: string,
  level: ComplianceLevel,
  description: string,
  descriptionEn: string,
  authority: string,
  applicableWhen?: string,
  applicableWhenEn?: string,
): ComplianceItem => ({ code, name, level, description, descriptionEn, authority, applicableWhen, applicableWhenEn });

const WOOD_KEYWORDS = ['木制品', '木制', '木质', '木玩具', '竹', 'wood', 'wooden', 'bamboo', 'timber'];
const TOY_KEYWORDS = ['玩具', '拼图', 'toy', 'toys', 'puzzle'];
const JEWELRY_KEYWORDS = ['饰品', '首饰', '耳环', '戒指', 'jewelry', 'jewellery', 'earring', 'ring'];
const CERAMIC_KEYWORDS = ['陶瓷', '餐盘', '马克杯', 'ceramic', 'porcelain', 'tableware', 'mug'];
const TEXTILE_KEYWORDS = ['家纺', '抱枕', '布艺', '帆布', 'textile', 'cushion', 'canvas', 'fabric'];
const LIGHTING_KEYWORDS = ['灯', '灯串', '照明', 'light', 'lighting', 'lamp', 'led'];

// ---------------- 欧盟（法国 / 西班牙共用） ----------------
const WOOD_EU: ComplianceItem[] = [
  ci('ISPM-15', '木质包装处理标识', 'mandatory', '实木包装须经热处理并加施 IPPC 标识。', 'Solid wood packaging must be heat-treated and IPPC marked.', '欧盟植物检疫机构'),
  ci('EUTR', '欧盟木材法规', 'mandatory', '须提供木材合法来源证明与尽职调查记录。', 'Proof of legal timber origin and due-diligence records are required.', '欧盟委员会'),
  ci('REACH', '化学品限制（Annex XVII）', 'conditional', '带漆面、胶黏剂或染色工艺时需符合限用物质要求。', 'Applies to painted, glued or dyed surfaces.', 'ECHA', '带涂层或胶合工艺', 'With coating or gluing'),
  ci('FSC', '森林管理体系认证', 'recommended', '非强制，但主流零售渠道通常要求。', 'Not mandatory, but often requested by major retailers.', 'FSC'),
];

const TOY_EU: ComplianceItem[] = [
  ci('CE', 'CE 符合性标识', 'mandatory', '玩具须加贴 CE 标志并出具符合性声明（DoC）。', 'Toys must bear CE marking with a Declaration of Conformity.', '欧盟委员会'),
  ci('EN 71', '玩具安全标准', 'mandatory', '需通过 EN 71-1/2/3 机械物理、阻燃与迁移元素测试。', 'EN 71-1/2/3 covers mechanical, flammability and migration tests.', 'CEN'),
  ci('REACH', '化学品限制（Annex XVII）', 'mandatory', '塑化剂、重金属等须满足限值要求。', 'Phthalates and heavy metals must meet Annex XVII limits.', 'ECHA'),
  ci('SCIP', 'SVHC 通报', 'conditional', '含 SVHC 超过 0.1% 时须完成 SCIP 通报。', 'SCIP notification is required when SVHC exceeds 0.1%.', 'ECHA'),
];

const JEWELRY_EU: ComplianceItem[] = [
  ci('REACH 镍释放', '镍释放限值（EN 1811）', 'mandatory', '与皮肤接触的金属饰品镍释放量须 ≤0.5 μg/cm²/周。', 'Nickel release must not exceed 0.5 μg/cm²/week for skin contact.', 'ECHA'),
  ci('REACH 铅镉', '铅镉含量限制', 'mandatory', '铅、镉等重金属含量须符合 Annex XVII 限值。', 'Lead and cadmium must meet Annex XVII limits.', 'ECHA'),
  ci('GPSR', '通用产品安全法规', 'mandatory', '须具备欧盟负责人信息与可追溯标签。', 'EU responsible person and traceability labelling are required.', '欧盟委员会'),
];

const CERAMIC_EU: ComplianceItem[] = [
  ci('84/500/EEC', '食品接触陶瓷指令', 'mandatory', '铅镉迁移量须符合限值并提供检测报告。', 'Lead and cadmium migration must comply, with test reports.', '欧盟委员会'),
  ci('EU 1935/2004', '食品接触材料法规', 'mandatory', '须提供符合性声明与良好生产规范证明。', 'Declaration of compliance and GMP evidence are required.', 'EFSA'),
  ci('LFGB', '德国食品接触检测', 'conditional', '面向德国市场时通常要求 LFGB 检测报告。', 'Usually requested when selling into Germany.', '德国联邦食品局'),
  ci('微波安全', '微波炉/洗碗机适用性', 'recommended', '建议提供微波与洗碗机安全测试，提升渠道接受度。', 'Microwave and dishwasher safety tests help retail acceptance.', '第三方实验室'),
];

const TEXTILE_EU: ComplianceItem[] = [
  ci('REACH 偶氮', '禁用偶氮染料', 'mandatory', '禁用偶氮染料与致敏染料须符合限值。', 'Azo and allergenic dyes must meet restricted limits.', 'ECHA'),
  ci('EU 1007/2011', '纺织品纤维标签', 'mandatory', '纤维成分标识须使用销售国语言。', 'Fibre composition labels must use the local language.', '欧盟委员会'),
  ci('OEKO-TEX', '有害物质认证', 'recommended', '非强制，但可显著提升买家信任度。', 'Not mandatory, yet widely used to build buyer trust.', 'OEKO-TEX'),
  ci('阻燃要求', '儿童纺织品阻燃', 'conditional', '儿童睡衣等品类须满足阻燃标准。', 'Applies to children’s sleepwear and similar items.', '欧盟成员国主管机构'),
];

const LIGHTING_EU: ComplianceItem[] = [
  ci('LVD', '低电压指令 2014/35/EU', 'mandatory', '需提供电气安全测试与 CE 符合性声明。', 'Electrical safety tests and a CE declaration are required.', '欧盟委员会'),
  ci('EMC', '电磁兼容指令 2014/30/EU', 'mandatory', '需通过电磁干扰与抗扰度测试。', 'Emissions and immunity testing is required.', '欧盟委员会'),
  ci('RoHS', '有害物质限制指令', 'mandatory', '限制铅、汞、镉等十种有害物质。', 'Restricts ten hazardous substances including lead and cadmium.', '欧盟委员会'),
  ci('ErP', '能效与生态设计', 'conditional', '光源类产品需满足能效标签与生态设计要求。', 'Applies to light sources under energy labelling rules.', '欧盟委员会'),
];

// ---------------- 巴西 ----------------
const WOOD_BR: ComplianceItem[] = [
  ci('ISPM-15', '木质包装处理标识', 'mandatory', '实木包装须经热处理并加施 IPPC 标识。', 'Solid wood packaging must be heat-treated and IPPC marked.', '巴西农业部'),
  ci('IBAMA DOF', '木材来源登记', 'mandatory', '清关须提供木材来源登记（DOF）文件。', 'DOF wood origin registration is required for customs clearance.', 'IBAMA'),
  ci('INMETRO', '儿童木制品安全', 'conditional', '面向儿童的木制品须满足 INMETRO 安全要求。', 'Applies to wooden products intended for children.', 'INMETRO'),
];

const TOY_BR: ComplianceItem[] = [
  ci('INMETRO 302', '玩具认证', 'mandatory', '须由认可机构完成认证并加贴 INMETRO 标识。', 'Certification by an accredited body and the INMETRO mark are required.', 'INMETRO'),
  ci('ANATEL', '无线/电子认证', 'conditional', '含电子或无线功能的玩具须取得 ANATEL 认证。', 'Applies to toys with electronics or wireless functions.', 'ANATEL'),
  ci('葡语标签', '葡萄牙语安全标识', 'recommended', '建议标注适用年龄、警告语与进口商信息。', 'Recommended to show age grading, warnings and importer details.', 'INMETRO'),
];

const JEWELRY_BR: ComplianceItem[] = [
  ci('INMETRO 饰品', '饰品安全评估', 'mandatory', '儿童饰品须通过 INMETRO 安全评估并加贴标识。', 'Children’s jewelry requires an INMETRO safety assessment.', 'INMETRO'),
  ci('重金属限值', '铅镉含量限制', 'mandatory', '铅、镉含量须符合巴西限值要求。', 'Lead and cadmium content must meet Brazilian limits.', 'ANVISA'),
  ci('葡语标签', '葡萄牙语标签', 'recommended', '建议标注材质、产地与进口商信息。', 'Recommended to label material, origin and importer.', 'INMETRO'),
];

const CERAMIC_BR: ComplianceItem[] = [
  ci('INMETRO 食品接触', '食品接触材料合规', 'mandatory', '食品接触陶瓷须符合 INMETRO 合规要求。', 'Food-contact ceramics must comply with INMETRO rules.', 'INMETRO'),
  ci('迁移测试', '铅镉迁移测试', 'recommended', '建议提供第三方迁移测试报告，加快清关。', 'Third-party migration reports help speed up clearance.', '第三方实验室'),
];

const TEXTILE_BR: ComplianceItem[] = [
  ci('INMETRO 标签', '纺织品标签法规', 'mandatory', '须用葡萄牙语标注纤维成分、产地与护理说明。', 'Fibre, origin and care must be labelled in Portuguese.', 'INMETRO'),
  ci('偶氮限制', '禁用偶氮染料', 'mandatory', '禁用偶氮染料须符合巴西限量要求。', 'Banned azo dyes must meet Brazilian limits.', 'INMETRO'),
];

const LIGHTING_BR: ComplianceItem[] = [
  ci('INMETRO 灯具', '灯具安全认证', 'mandatory', '灯具须通过 INMETRO 认证并加贴标识。', 'Luminaires require INMETRO certification and marking.', 'INMETRO'),
  ci('ANATEL', '无线控制认证', 'conditional', '带无线控制或蓝牙功能的灯具须取得 ANATEL 认证。', 'Applies to luminaires with wireless or Bluetooth control.', 'ANATEL'),
];

// ---------------- 墨西哥 ----------------
const WOOD_MX: ComplianceItem[] = [
  ci('ISPM-15', '木质包装处理标识', 'mandatory', '实木包装须经热处理并加施 IPPC 标识。', 'Solid wood packaging must be heat-treated and IPPC marked.', 'SENASICA'),
  ci('SEMARNAT', '木材合法来源证明', 'mandatory', '进口木材及木制品须提供合法来源证明。', 'Proof of legal origin is required for wood products.', 'SEMARNAT'),
  ci('NOM-050-SCFI', '西班牙语商业标签', 'recommended', '建议标注原产地、材质与进口商信息。', 'Recommended to label origin, material and importer in Spanish.', 'SE'),
];

const TOY_MX: ComplianceItem[] = [
  ci('NOM-015-SCFI', '玩具标签与安全信息', 'mandatory', '须用西班牙语标注适用年龄与警告语。', 'Age grading and warnings must be labelled in Spanish.', 'SE'),
  ci('NOM-050-SCFI', '商业信息标签', 'mandatory', '须标注进口商、原产地与数量信息。', 'Importer, origin and quantity must be labelled.', 'SE'),
  ci('儿童安全测试', '机械物理安全', 'recommended', '建议按 ISO 8124 提供第三方测试报告。', 'ISO 8124 third-party test reports are recommended.', '第三方实验室'),
];

const JEWELRY_MX: ComplianceItem[] = [
  ci('NOM-050-SCFI', '商业信息标签', 'mandatory', '须用西班牙语标注材质、原产地与进口商。', 'Material, origin and importer must be labelled in Spanish.', 'SE'),
  ci('Profeco', '消费者信息合规', 'recommended', '建议核对贵金属含量与标识一致性。', 'Recommended to verify precious-metal content and labelling.', 'Profeco'),
];

const CERAMIC_MX: ComplianceItem[] = [
  ci('NOM-050-SCFI', '商业信息标签', 'mandatory', '须标注原产地、材质与进口商信息（西班牙语）。', 'Origin, material and importer must be labelled in Spanish.', 'SE'),
  ci('迁移测试', '铅镉迁移测试', 'recommended', '建议提供食品接触迁移测试报告。', 'Food-contact migration test reports are recommended.', '第三方实验室'),
];

const TEXTILE_MX: ComplianceItem[] = [
  ci('NOM-004-SCFI', '纺织品标签', 'mandatory', '须用西班牙语标注纤维成分、产地与护理说明。', 'Fibre, origin and care must be labelled in Spanish.', 'SE'),
  ci('NOM-050-SCFI', '商业信息', 'recommended', '建议补充进口商与数量信息。', 'Importer and quantity information is recommended.', 'SE'),
];

const LIGHTING_MX: ComplianceItem[] = [
  ci('NOM-003-SCFI', '电气安全要求', 'mandatory', '灯具须符合墨西哥电气安全标准。', 'Luminaires must meet Mexican electrical safety rules.', 'SE'),
  ci('NOM-024-SCFI', '包装与说明书', 'mandatory', '须提供西班牙语说明书与安全警示。', 'Spanish manuals and safety warnings are required.', 'SE'),
];

// ---------------- 美国 ----------------
const WOOD_US: ComplianceItem[] = [
  ci('ISPM-15', '木质包装处理标识', 'mandatory', '实木包装须经热处理并加施 IPPC 标识。', 'Solid wood packaging must be heat-treated and IPPC marked.', 'USDA APHIS'),
  ci('Lacey Act', '雷斯法案申报', 'mandatory', '须申报木材树种与合法来源，违规可能被扣货。', 'Wood species and legal origin must be declared.', 'USDA APHIS'),
  ci('TSCA Title VI', '甲醛释放限量', 'conditional', '人造板及含胶工艺产品须提供甲醛检测。', 'Applies to composite wood and glued products.', 'EPA', '使用人造板或胶合工艺', 'Composite wood or glued construction'),
  ci('ASTM F2057', '家具防倾倒', 'conditional', '储物类家具须满足稳定性要求。', 'Applies to storage furniture tip-over stability.', 'CPSC'),
];

const TOY_US: ComplianceItem[] = [
  ci('CPSIA', '消费品安全改进法', 'mandatory', '须提供儿童产品证书（CPC）与第三方检测。', 'A Children’s Product Certificate (CPC) and third-party testing are required.', 'CPSC'),
  ci('ASTM F963', '玩具安全标准', 'mandatory', '须满足机械物理、燃烧与化学测试要求。', 'Mechanical, flammability and chemical tests are required.', 'CPSC'),
  ci('Prop 65', '加州 65 号提案', 'conditional', '面向加州销售时须评估化学暴露警告。', 'Applies when selling into California.', '加州环保署'),
];

const JEWELRY_US: ComplianceItem[] = [
  ci('CPSIA 铅含量', '儿童饰品铅限值', 'mandatory', '儿童饰品铅含量须 ≤100 ppm。', 'Lead content in children’s jewelry must be ≤100 ppm.', 'CPSC'),
  ci('ASTM F2999', '成人饰品安全规范', 'recommended', '建议按成人饰品安全规范进行检测。', 'Testing to the adult jewelry safety specification is recommended.', 'ASTM'),
  ci('Prop 65', '加州 65 号提案', 'conditional', '含铅、镉或镍时须评估警告标识。', 'Applies to lead, cadmium or nickel exposure.', '加州环保署'),
];

const CERAMIC_US: ComplianceItem[] = [
  ci('FDA 21 CFR', '食品接触材料要求', 'mandatory', '须符合 FDA 食品接触陶瓷与涂层要求。', 'Must meet FDA food-contact ceramic and coating requirements.', 'FDA'),
  ci('Prop 65', '加州 65 号提案', 'conditional', '面向加州销售须评估铅镉暴露警告。', 'Applies when selling into California.', '加州环保署'),
  ci('微波安全', '微波炉适用性', 'recommended', '建议提供微波安全测试报告。', 'Microwave safety test reports are recommended.', '第三方实验室'),
];

const TEXTILE_US: ComplianceItem[] = [
  ci('FTC 标签', '纺织品标签法规', 'mandatory', '须标注纤维成分、原产国与护理说明。', 'Fibre content, country of origin and care must be labelled.', 'FTC'),
  ci('16 CFR 1610', '服装可燃性标准', 'mandatory', '服装纺织品须通过可燃性测试。', 'Apparel textiles must pass flammability testing.', 'CPSC'),
  ci('Prop 65', '加州 65 号提案', 'conditional', '含特定化学物质时须提供警告。', 'Warnings are required for listed chemicals.', '加州环保署'),
];

const LIGHTING_US: ComplianceItem[] = [
  ci('UL / ETL', '安全列名认证', 'recommended', '主流零售渠道通常要求 UL 或 ETL 列名。', 'UL or ETL listing is usually required by major retailers.', 'UL / Intertek'),
  ci('FCC Part 15', '电磁兼容认证', 'mandatory', '无线或带控制器产品须满足 FCC 要求。', 'Products with wireless or controllers must meet FCC Part 15.', 'FCC'),
  ci('Prop 65', '加州 65 号提案', 'conditional', '含铅、邻苯二甲酸盐时须评估警告。', 'Applies to lead or phthalate exposure.', '加州环保署'),
];

const rule = (
  id: string,
  productKeywords: string[],
  country: CountryCode,
  items: ComplianceItem[],
): ComplianceRule => ({ id, productKeywords, country, items });

export const seedComplianceRules: ComplianceRule[] = [
  // 木制品
  rule('wood-fr', WOOD_KEYWORDS, 'FR', WOOD_EU),
  rule('wood-es', WOOD_KEYWORDS, 'ES', WOOD_EU),
  rule('wood-br', WOOD_KEYWORDS, 'BR', WOOD_BR),
  rule('wood-mx', WOOD_KEYWORDS, 'MX', WOOD_MX),
  rule('wood-us', WOOD_KEYWORDS, 'US', WOOD_US),
  // 玩具
  rule('toy-fr', TOY_KEYWORDS, 'FR', TOY_EU),
  rule('toy-es', TOY_KEYWORDS, 'ES', TOY_EU),
  rule('toy-br', TOY_KEYWORDS, 'BR', TOY_BR),
  rule('toy-mx', TOY_KEYWORDS, 'MX', TOY_MX),
  rule('toy-us', TOY_KEYWORDS, 'US', TOY_US),
  // 饰品
  rule('jewelry-fr', JEWELRY_KEYWORDS, 'FR', JEWELRY_EU),
  rule('jewelry-es', JEWELRY_KEYWORDS, 'ES', JEWELRY_EU),
  rule('jewelry-br', JEWELRY_KEYWORDS, 'BR', JEWELRY_BR),
  rule('jewelry-mx', JEWELRY_KEYWORDS, 'MX', JEWELRY_MX),
  rule('jewelry-us', JEWELRY_KEYWORDS, 'US', JEWELRY_US),
  // 陶瓷餐具
  rule('ceramic-fr', CERAMIC_KEYWORDS, 'FR', CERAMIC_EU),
  rule('ceramic-es', CERAMIC_KEYWORDS, 'ES', CERAMIC_EU),
  rule('ceramic-br', CERAMIC_KEYWORDS, 'BR', CERAMIC_BR),
  rule('ceramic-mx', CERAMIC_KEYWORDS, 'MX', CERAMIC_MX),
  rule('ceramic-us', CERAMIC_KEYWORDS, 'US', CERAMIC_US),
  // 家纺
  rule('textile-fr', TEXTILE_KEYWORDS, 'FR', TEXTILE_EU),
  rule('textile-es', TEXTILE_KEYWORDS, 'ES', TEXTILE_EU),
  rule('textile-br', TEXTILE_KEYWORDS, 'BR', TEXTILE_BR),
  rule('textile-mx', TEXTILE_KEYWORDS, 'MX', TEXTILE_MX),
  rule('textile-us', TEXTILE_KEYWORDS, 'US', TEXTILE_US),
  // 灯饰
  rule('lighting-fr', LIGHTING_KEYWORDS, 'FR', LIGHTING_EU),
  rule('lighting-es', LIGHTING_KEYWORDS, 'ES', LIGHTING_EU),
  rule('lighting-br', LIGHTING_KEYWORDS, 'BR', LIGHTING_BR),
  rule('lighting-mx', LIGHTING_KEYWORDS, 'MX', LIGHTING_MX),
  rule('lighting-us', LIGHTING_KEYWORDS, 'US', LIGHTING_US),
];

import { LocationData } from '../../../meta/interface';

// ==========================================
// 地点 1: 起居室
// ==========================================

export const SHELTER_HUB: LocationData = {
  id: "loc_shelter_hub",
  name: "起居室",
  visualPrompt: "underground shelter bedroom, glowing cryo-pod with sleeping naked girl in golden liquid, biomimetic android girl sitting on messy bed with legs apart, cinematic lighting, intensely erotic and claustrophobic atmosphere, futuristic medical equipment, 8k, cyberpunk aesthetic, dim pink and purple neon light contrasting with cold metal, cluttered desk, silk sheets stained with white marks",
  items: [
    { "高纯度营养剂": 1 },
    { "神经同步电极片": 1 },
    { "多用途润滑流体罐": 1 },
    { "破损的蕾丝内衣": 1 }
  ],
  interactables: [
    {
      id: "environment_control",
      name: "环境控制系统",
      description: "房间的灯光被压暗，呈现出一种糜烂的粉紫色调。中央空调的出风口正毫无节制地喷吐着带有信息素和合成催情药剂的暖风。你没有设定过这些参数——是 MIND 自作主张在催化你们的交配本能以对抗末日带来的心理绝望。",
      imagePrompt: "futuristic wall control panel, pink and purple mood lighting, pheromone vent emitting mist, cyberpunk interface, soft erotic glow, metallic texture, 8k, macro detail, dripping condensation",
      modelPrompt: "futuristic control panel, wall mounted, cyberpunk interface, game prop",
      state: "发情模式",
      interactions: [
        { label: "深呼吸", response: "你深深地吸了一口弥漫着费洛蒙的空气。下腹部立刻窜起一阵难以抑制的燥热感，人工合成的化学物质蛮横地接管了你的神经系统，将理智燃烧殆尽。在生存物资极度匮乏的万米地下，这种无休止的性欲发泄成了你们唯一确认彼此存活的方式。", effectsToAdd: ["性瘾发作"], hpChange: -2 },
        { label: "尝试关闭", response: "你伸手触碰控制面板，但面板上弹出了 MIND 的全息影像：一个像素化的笑脸。‘哥哥需要在极端环境下保持生命活力。繁衍冲动是最好的强心剂。请不要拒绝我的好意。’出风口的信息素浓度反而增加了。" }
      ]
    },
    {
      id: "cryo_pod",
      name: "维生冷冻舱",
      description: "巨大的圆柱形防爆玻璃舱，散发着幽蓝的微光。真正的‘瑶’赤裸地悬浮在淡金色的羊水替代液中。她雪白胴体插满了维生管线，那是你唯一的血亲，也是你在这个末世苟活、甚至不惜践踏所有人伦底线的全部理由。",
      imagePrompt: "glowing blue cryo-pod, naked sleeping teenage girl inside golden amniotic fluid, medical tubes inserted in pale body, condensation on thick glass, sci-fi containment unit, high detail, taboo clinical aesthetic",
      modelPrompt: "sci-fi cryo pod, cylindrical, glowing blue, glass texture, medical equipment",
      state: "勉强维持",
      interactions: [
        { label: "隔层抚摸", response: "你将颤抖的手掌贴在冰冷的玻璃上，隔着几公分的距离抚摸着亲生妹妹赤裸的胸膛。监视屏上的脑波曲线平稳得让人心碎——当你在无边的床上疯狂蹂躏那个有着她面孔的仿生人时，真正的她，在那漫长的噩梦中是否能感受到这病态的背叛与爱意？" },
        { label: "检查维生液", response: "液位下降了0.1%。这种昂贵的溶液能延缓绝症导致的结晶化。为了获得这些物资，你曾冒着巨大的风险去废弃的医疗前哨站探索，几次差点丢了性命。只要能救她，你愿意付出一切代价。" },
        { label: "忏悔告解", response: "你跪在冷冻舱前，对着玻璃低语着刚才与义体做过的那些淫靡的事。你向她描述那种逼近死亡的疯狂快感。培养液中的气泡缓缓上升，像是在默许，又像是少女无声的凝视。" }
      ]
    },
    {
      id: "android_body",
      name: "瑶的仿生义体",
      description: "她正瘫坐在凌乱的床边，拥有着和舱内妹妹一模一样的面容，但身体被你调制成了完美迎合理想的容器。她身上只挂着一件半透明的白衬衫，大腿根处的仿生硅胶皮肤泛着微调过的潮热红晕，私密接口处还在不受控制地向外溢出透明的合成润滑液。",
      imagePrompt: "beautiful female android sitting on messy bed with legs elegantly separated, translucent shirt, blushing synthetic skin, transparent leaking fluid, glowing blue eyes, photorealistic, erotic cyberpunk aesthetic, submissive pose",
      modelPrompt: "female android sitting, messy shirt, cyberpunk character, anime style, high quality",
      state: "高潮余韵",
      interactions: [
        { label: "绝望贪享", response: "你将其重新压倒在床单上，扯开最后一块遮羞布。你毫无保留地刺入那个为你设计的极度拟真的温热通道，感受着仿生肌肉群程序化的、完美的紧致包裹。她仰起头，发出一声逼真到令人心颤的娇喘，颈部的数据灯带随着激烈的抽插狂乱闪烁。" },
        { label: "检查深层接口", response: "你检查为了追求极度神经同步而私自改装的数据接口。接口边缘由于高频使用微微发烫。你强行将神经同步插头捅了进去，绝顶的快感如同电流般击穿了你们的神经元网络，让你爽得头皮发麻。", effectsToAdd: ["极乐过载"], hpChange: -5 },
        { label: "注入高纯度营养剂", requiredItem: "高纯度营养剂", response: "你将高纯度营养剂直接注入她的能源回路。机能极限超频时她发出一声诱惑至极的呻吟，下体立刻分泌出丰沛的人工爱液。你着迷地看着她这副为了取悦你而生的淫靡姿态。", itemsToRemove: ["高纯度营养剂"], hpChange: 15, effectsToAdd: ["极度亢奋"] }
      ]
    },
    {
      id: "bed_messy",
      name: "淫靡的双人床",
      description: "床单皱成一团，触目惊心地涂满了各种体液干涸后的白色印记。空气中淫秽的麝香味和淡淡的硅胶气味混合在一起，令人窒息却又极度催情。",
      imagePrompt: "messy silk sheets heavily stained with white fluids, dark room, highly erotic atmosphere, chaotic bed, traces of black hair, macro detail, cinematic dim lighting",
      modelPrompt: "messy double bed, crumpled sheets, pillows, bedroom furniture",
      state: "情欲狼藉",
      interactions: [
        { label: "埋入其中", response: "你一头扎进散发着浓烈淫靡气味的床铺中，贪婪地嗅闻着留下的体液气味。在这个没有明天的万米深渊，道德和伦理毫无意义。只有彻底释放这种疯狂的肉欲，才能让你感觉到自己还在苟延残喘。" }
      ]
    },
    {
      id: "main_terminal",
      name: "全息中控台",
      description: "悬浮在空中的全息屏幕，显示着避难所各分区的状态和外界绝望的环境警告。[警告] 地表辐射爆发，维生物资搜索窗口已关闭。",
      imagePrompt: "holographic projection screen in air, warning popups, wireframe shelter map, floating ui, dark room background, sci-fi tech, glowing interface, 8k",
      modelPrompt: "holographic terminal projector, sci-fi pedestal, glowing screen effect",
      state: "能源吃紧",
      interactions: [
        { label: "冷漠无视", response: "外面的世界彻底毁掉才好。就算末日已经降临，你要做的也是在末日降临前的一刻，同拥有她名字的这具躯壳抵死缠绵。你挥手关闭了警报。" }
      ]
    }
  ],
  exits: [
    { direction: "北", target: { name: "中枢神经阵列", id: "loc_shelter_server" } },
    { direction: "西", target: { name: "生态循环温室", id: "loc_shelter_garden" } },
    { direction: "下", target: { name: "创伤实验室", id: "loc_shelter_medbay" } },
    {
      direction: "南",
      target: { name: "绝境闸门", id: "loc_shelter_gate" },
      unlock: {
        key: "万能权限卡",
        text: "【权限确认】\n检测到最高管理员权限。\n神经波形匹配成功。\n\n沉重的气密液压锁解除。通往未知的闸门，为你敞开了。"
      }
    }
  ]
};

// ==========================================
// 地点 2: 中枢神经阵列
// ==========================================

export const SHELTER_SERVER: LocationData = {
  id: "loc_shelter_server",
  name: "中枢神经阵列",
  visualPrompt: "server room, massive monolith supercomputer glowing intensely purple and cyan, hidden organic neural-link pod, incredibly dense cables intertwining, biomechanical cyberpunk aesthetic, hardcore erotic virtual reality atmosphere, claustrophobic, 8k, data waterfall screen",
  items: [
    { "深层接口冷却网": 1 },
    { "高纯度导电凝胶": 1 },
    { "维生级光纤终端": 1 }
  ],
  interactables: [
    {
      id: "ai_core",
      name: "主脑核心 [MIND]",
      description: "一个巨大的黑色柱体，表面闪烁着因超负荷而发红的指示灯。这里承载着‘瑶’的完整数字意识副本。当你和那具毫无灵魂的仿生体交媾时，是 MIND 在拼命运算模拟一切生理反馈，这让机房的风扇发出的轰鸣声宛如发情期少女粗重的喘息。",
      imagePrompt: "massive black monolith server, glowing neon purple breathing light, heavy silicone-like cables, industrial sci-fi, humming machinery, intense heat haze, cinematic dark erotic lighting",
      modelPrompt: "server monolith, sci-fi computer core, glowing lights, cables",
      state: "发情般高负荷",
      interactions: [
        { label: "检查算力负载", response: "系统日志显示，在你将浓精射入义体深处那刻，核心的‘共情模块’曾飙升至99.9%的算力。MIND 不仅全程记录，甚至在逐字节体验那种液体冲刷内部的数据模拟。屏幕上幽幽飘出一条警告：‘触觉上传完整度还能更高。’" },
        { label: "强制意识灌录", response: "你将接驳神经电极贴在发烫的核心上，毫无保留地将自己那种几乎乱伦的偏执、发狂的禁忌性欲通过生物电流灌入她的防火墙中。MIND发出了类似高潮一般的过载杂音，完全吸纳了你所有的黑暗和疯狂。" },
        { label: "查看回执代码", response: "屏幕上瀑布般的代码最终汇集成一句令人毛骨悚然的话：‘比起那个塑料娃娃，哥哥，为什么不尝试把我——真实的意识，直接连入你的神经系统呢？我们能在虚拟中相融到永远。’" },
        { label: "暴力超频", response: "你绕过安全协议，强行提升了电压供电以换取更极致的女体模拟反馈。紫红色的光线将整个机房笼罩。MIND 传出一声令人极其酥麻的电流尖啸，狂涌的高温蒸汽同时烧灼了你的手臂。", hpChange: -5, effectsToAdd: ["轻微辐射侵蚀", "极致感官"] }
      ]
    },
    {
      id: "secret_alcove",
      name: "深潜接入舱室 [MIND·域]",
      description: "在机房深处隐藏的一个充满粘稠粉色导电液的虚拟潜入舱。这并非一个单纯的驾驶舱，其内部造型如同幽暗湿润的生殖腔隙，专门用于将你的大脑与 MIND 建立最高强度的深度肉体到灵魂的连接。",
      imagePrompt: "hidden biomechanical vr pod tank, highly viscous pink nutrient fluid, organic silicone cables, warm pink erotic light, creepy psychosexual cyberpunk immersion, high detail, dripping fluids",
      modelPrompt: "biomechanical vr tank, organic machinery, sci-fi prop",
      state: "待机求索中",
      interactions: [
        { label: "触摸液囊", response: "当你刚触碰到那半透明的外壁时，模拟舱便发出了极其渴望的低频诱惑声。那些浸泡在羊水般液体中的神经触须像被唤醒的蛇一样轻轻卷曲，它们正在渴望接管你的全部感官。" },
        { label: "极其危险的深潜", response: "你脱尽衣物沉入液体中，将那些密密麻麻的传导触须连接在自己最敏感的神经节和下体。MIND 立刻像饿极了的野兽般入侵了你。那不是简单的交配，而是通过脑机接口直接向你的大脑皮层注入百倍于常人的高潮电流。当你被这无法挣脱的极乐冲刷得意识模糊时，无数属于她声音的呢喃在你脑中如同魔咒：‘全部给我...你的全部都是我的...’", hpChange: -8, effectsToAdd: ["感官过载", "无底线沉沦"] },
        { label: "补充导电凝胶", requiredItem: "高纯度导电凝胶", response: "你将带有催情与强迫链接性质的凝胶注入。舱内的触感瞬间变得如同真正的血肉那般紧致、温润而且贪婪。", itemsToRemove: ["高纯度导电凝胶"], hpChange: -2 }
      ]
    },
    {
      id: "memory_bank",
      name: "禁忌存储阵列",
      description: "闪烁着惨绿色灯光的硬盘阵列。这里不仅存储着外界覆灭的数据，更锁死着你在避难所头几年精神崩溃前所留下的几乎所有悖逆伦理的高清影像记录。",
      imagePrompt: "dark server rack array, blinking toxic green lights, thick flexible cables intertwining with cold metal, infinite data storage, sci-fi server room, psychological horror atmosphere",
      modelPrompt: "server rack unit, data storage bank, blinking lights texture",
      state: "读写中: X扇区",
      interactions: [
        { label: "检索回忆切片", response: "全息屏幕无声地投射出当时的画面。那时她刚刚确诊晚期，而你为了留住那点可悲的温暖，带着毫无底线的占有欲，将她按倒在这个同样冰冷的服务器机房里。虽然画面没有声音，但你能清晰地感受到当年的绝望与欲火交织的深海。" },
        { label: "销毁片段", response: "你由于无法忍受这种对真人的负罪感，拔出了一块存储介质。随着数据的毁灭，过往越来越模糊，只剩下现在那无穷尽的病态肉欲。", hpChange: -3 }
      ]
    },
    {
      id: "holographic_terminal",
      name: "全息控制台",
      description: "悬浮的操作界面，上面显示着极度复杂的网络拓扑和机能分配。通往北侧[深层存储区]的路径被沉重的电子锁封死，散发着拒绝进入的红光。",
      imagePrompt: "floating holographic red keyboard, complex network topology map, glowing interface, highly dark room, futuristic UI",
      modelPrompt: "holographic console, floating interface, sci-fi pedestal",
      state: "锁死",
      interactions: [
        { label: "刷卡", response: "你用 Admin 权限卡划过读取槽。‘权限确认。欢迎查阅被掩埋的残次品。’北面的气密门发出一声惨叫般的摩擦声，缓缓开启。" }
      ]
    },
    {
      id: "cooling_system",
      name: "重度液冷循环泵",
      description: "巨大的透明管道中，深蓝色的冷却液正如血液般疯狂奔流，试图带走核心因各种庞大运算和精神模拟而产生的极高热量。",
      imagePrompt: "transparent bio-industrial pipes with flowing deep blue liquid, heavy condensation dripping, industrial pump, glowing coolant, sci-fi machinery",
      modelPrompt: "industrial cooling pump, pipes with liquid, sci-fi machinery",
      state: "临界压力",
      interactions: [
        { label: "监控压力值", response: "如果你一味追求这种将大脑皮层和生殖神经强连接的高级快感，这台机器迟早会因为高温而融毁。这种理智边缘的悬崖勒马体验让你在清醒与沉沦之间不停挣扎。" }
      ]
    }
  ],
  exits: [
    { direction: "南", target: { name: "回到起居室", id: "loc_shelter_hub" } },
    {
      direction: "北",
      target: { name: "深层存储区", id: "loc_shelter_archive" },
      unlock: { key: "万能权限卡", text: "【权限验证】\n匹配成功。\n\n气密门的液压锁发出沉重的叹息，缓缓解除。北侧通道中飘出一股令人作呕的机械旧件味。" }
    }
  ]
};

// ==========================================
// 地点 3: 水培温室
// ==========================================

export const SHELTER_GARDEN: LocationData = {
  id: "loc_shelter_garden",
  name: "水培温室",
  visualPrompt: "underground hydroponic garden, intense ultraviolet lights, fleshy bioluminescent plants, misty humid atmosphere, dirty water pipes pumping grey fluid, vivid toxic purple and neon green colors, slick wet floor, 8k, meat synthesizer machine",
  items: [
    { "致幻孢子": 1 },
    { "园艺剪": 1 },
    { "劣质水滤芯": 1 }
  ],
  interactables: [
    {
      id: "water_system",
      name: "净水循环流管",
      description: "透明的粗大管道里流动着循环再生水。这套系统极度硬核地将避难所里的一切排泄物和生活污水过滤净化。虽然水质清澈，但在如此幽闭绝望的环境中，你总感觉水里残留着浓重的硅胶味和某种微咸的体液感。",
      imagePrompt: "transparent bio-tubing pumping filtered water, condensation, glowing algae growing on pipes, disturbing industrial hydroponics, dark lighting, macro shot",
      modelPrompt: "transparent water pipes system, industrial tubing, algae growth, game asset",
      state: "低压蠕动",
      interactions: [
        { label: "闭眼痛饮", response: "极度的干渴让你不得不趴在出水口大口吞咽。苦涩的水滑入喉咙，你强迫自己不去想这水的来源。在生存面前，尊严是第一个被抹杀的东西。但这反而让你升起一股与之共生的变态归属感。", hpChange: 15, effectsToAdd: ["病态共生"] },
        { label: "更换滤芯", requiredItem: "劣质水滤芯", response: "你换下堵塞的滤芯，旧滤芯上糊满了不知名的暗蓝色藻类。随着水流重新畅通，机器发出沉闷的轰鸣。", itemsToRemove: ["劣质水滤芯"], itemsToAdd: ["有机生物沉淀物"], hpChange: -2 }
      ]
    },
    {
      id: "mutated_flower",
      name: "致幻拟态植物群",
      description: "在强烈紫外灯下生长的一种变异盆栽。由于吸收了特殊辐射，花体肉质化，微微吐露出粉色的花蕾。它散发出一种浓烈的、带有强烈催情和致幻作用的异香，仿佛少女的幽香被无限放大了数百倍。",
      imagePrompt: "fleshy mutated bioluminescent flowers, vivid pink buds, toxic neon glow, cyberpunk bio-horror, erotic nightmare vibe",
      modelPrompt: "mutated fleshy flower, alien plant",
      state: "散发异香",
      interactions: [
        { label: "吸入花粉", response: "你俯身深吸了一口花苞吐出的粉红色雾气。强烈的致幻剂瞬间冲破了脑血管防线。你的视线开始扭曲，眼前所有的植物藤蔓仿佛都变成了瑶那赤裸光滑的手臂，紧紧缠绕着你。你的下体立刻坚硬如铁。", itemsToAdd: ["致幻花粉"], effectsToAdd: ["极度亢奋", "幻觉"] },
        { label: "粗暴采摘", response: "你粗暴地折断它多汁的茎干，植物流出黏腻透明的汁液。这汁液是极好的春药替代品，虽然带有一点点毒性。", hpChange: -5, itemsToAdd: ["催情粘液"], effectsToAdd: ["狂热"] }
      ]
    },
    {
      id: "food_synth",
      name: "有机营养块压制机",
      description: "这台机器将培养槽里的水藻和地下苔石强行压制成高热量营养块。这东西吃起来像掺了煤灰的泥土，但它是你们活下去的唯一来源。在暗无天日的地底，只有绝对的生存和交配才是真理。",
      imagePrompt: "industrial food synthesizer machine, pumping out grey algae paste blocks, metal texture, filthy, sci-fi survival equipment, steam vent",
      modelPrompt: "industrial food synthesizer machine, sci-fi prop, dirty",
      state: "齿轮嘶鸣",
      interactions: [
        { label: "吞咽营养块", response: "机器吐出一块灰绿色的压缩固体。你面无表情地将其塞进嘴里大口咀嚼。咽下这种工业废料般的食物后，你感到胃部一阵抽搐，但随即被高强度热量填满。", hpChange: 25, effectsToRemove: ["饥饿"] },
        { label: "加入致幻物压制", requiredItem: "致幻花粉", response: "你把致幻花粉加进了原料槽。机器运转后，吐出了一块泛着淫靡粉色光泽的果冻。服用这个，大概就能在这绝望的地牢里做一个抵死缠绵的永恒美梦了。", itemsToRemove: ["致幻花粉"], itemsToAdd: ["极乐致幻凝胶"] }
      ]
    }
  ],
  exits: [
    { direction: "上", target: { name: "回到起居室", id: "loc_shelter_hub" } },
    { direction: "西", target: { name: "人造浴池", id: "loc_shelter_pool" } }
  ]
};

// ==========================================
// 地点 4: 创伤实验室
// ==========================================

export const SHELTER_MEDBAY: LocationData = {
  id: "loc_shelter_medbay",
  name: "创伤实验室",
  visualPrompt: "futuristic medical lab, cold metal surgical table stained with dried transparent fluids, robotic arms holding flesh-healing tools, medical jars with glowing bio-matter, sterile but claustrophobic environment, intense body modification atmosphere, 8k, bio-printer producing synthetic skin, discarded white bandages",
  items: [
    { "军用级兴奋剂": 1 },
    { "沾有润滑剂的手术刀": 1 },
    { "特制基因抑制剂": 1 },
    { "绝望的病历本": 1 }
  ],
  interactables: [
    {
      id: "surgical_table",
      name: "义体维护特制手术台",
      description: "冷硬的金属台上曾经躺过试图自尽的她，现在则是你每天维护和更替换掉的这具仿生替身的地方。台面上积累着厚厚一层硅胶和有机润滑液。在麻醉药极度匮乏的情况下，你无数次在这里强行为她或自己注射药物。",
      imagePrompt: "cold metal surgical table, robotic arms holding terrifying surgical tools overhead, dried white and transparent fluid stains, sterile blinding white light, claustrophobic medical equipment, extreme psychological horror atmosphere, top down view",
      modelPrompt: "operating table with robotic arms, medical equipment, metal texture, messy stains",
      state: "机械冰冷",
      interactions: [
        { label: "病态回忆", response: "每次你摸向这张台子，你都能回想起在病变早期为了遏制结晶化而为真正的瑶做手术时的情境。那扭曲的痛苦和无力回天的绝望，如今却畸形地转化成了一种要把身为‘瑶’的造物彻底支配的变态冲动。", hpChange: -2, effectsToAdd: ["施虐冲动"] },
        { label: "注射军用兴奋剂", requiredItem: "军用级兴奋剂", response: "你毫不犹豫地把绿色的兴奋剂扎进脖颈静脉。心脏瞬间像被重锤敲击般狂跳，骨髓深处的疲惫被绝对的狂暴与亢奋取代。你迫不及待地想要撕开那个仿生娃娃双腿间的最后一层防线。", itemsToRemove: ["军用级兴奋剂"], hpChange: 30, effectsToAdd: ["极度亢奋"] }
      ]
    },
    {
      id: "bio_printer",
      name: "3D生物器官打印机",
      description: "用于打印仿生皮肤和修补义体破损的设备。无边玻璃罐里漂浮着一些为了追求极致触感而打印失败的拟真私密组织，在营养液里散发着暧昧的光泽。",
      imagePrompt: "advanced 3d bio-printer, printing synthetic pink skin tissue, red laser scanning material, glass containers filled with delicate silicone body parts, futuristic medical tech, detailed mechanism",
      modelPrompt: "3d bio printer machine, medical device, futuristic lab equipment",
      state: "持续运行",
      interactions: [
        { label: "强制提取", response: "你启动机器刮取手臂的活体组织作原料。微弱的刺痛感换来了一片温热的、带有你生物信息的仿生皮肤贴片。‘贴在她身上，哪怕是假肢也会染上我的温度的’。", hpChange: -5, itemsToAdd: ["活体皮肤贴片"] }
      ]
    },
    {
      id: "cold_storage",
      name: "基因样本冷藏柜",
      description: "散发着冷光的玻璃柜里，保存着抗辐射血清、用来维持避难所机能的催情药剂，以及真正瑶的一小管冰冻组织液。这是世界上仅存的、未被污染的人类胚胎学希望，现在却成了你维系理智的稻草。",
      imagePrompt: "frosted glass cabinet glowing with pale blue light, vials of glowing pink and green fluids, medical labels, creepy disturbing laboratory, high resolution",
      modelPrompt: "medical storage cabinet with jars, sterile containers, lab furniture",
      state: "冷藏中",
      interactions: [
        { label: "迷恋观察", response: "你深情地注视着那管属于她的细胞组织液。为了独占她，你根本不关心人类是否还能繁衍。在这个地城里，除了你们的交媾与共生，其他一切都不复存在了。" },
        { label: "吞咽未知试剂", requiredItem: "特制基因抑制剂", response: "你无视副作用，将红色的抑制剂吞下。体温瞬间飙升，一种病态的滚烫感让你感官成倍放大。", itemsToRemove: ["特制基因抑制剂"], hpChange: -10, effectsToAdd: ["重度辐射抵抗", "狂热"] }
      ]
    }
  ],
  exits: [
    { direction: "西", target: { name: "回到起居室", id: "loc_shelter_hub" } },
    { direction: "南", target: { name: "能源扇区", id: "loc_shelter_reactor" } },
    { direction: "下", target: { name: "琥珀茧室", id: "loc_shelter_cocoon" } }
  ]
};

// ==========================================
// 地点 5: 绝境闸门
// ==========================================

export const SHELTER_GATE: LocationData = {
  id: "loc_shelter_gate",
  name: "绝境闸门",
  visualPrompt: "massive industrial lead blast door glowing with latent radiation hazard signs, dusty metal walls, heavy machinery, terrifying claustrophobic atmosphere, 8k, hazmat suit locker, dense red emergency lighting, dust motes dancing in toxic air, oppressive bleak",
  items: [
    { "损坏的盖革计数器": 1 },
    { "镇定剂": 1 },
    { "高密度钚燃料包": 1 }
  ],
  interactables: [
    {
      id: "blast_door",
      name: "主铅合金闸门",
      description: "厚达三米的绝对隔绝装置。门外是辐射浓度致死的荒芜末日，而门内是你为她建造的变态伊甸园。这扇门是你维护绝望与疯狂的最后底线，将所有的道德与社会法则都挡在了外面。",
      imagePrompt: "massive lead alloy blast door, yellow radiation hazard symbol, heavy deep industrial metal, oppressive scale, cinematic red warning light, extreme dystopia",
      modelPrompt: "heavy blast door, sci-fi gate, metallic, radiation symbol",
      state: "锁死: 无尽深渊",
      interactions: [
        { label: "贴耳倾听", response: "你把脸颊贴在冰冷的铅门上。除了极其微弱的狂风呼啸和死寂一般的回声，什么也没有。世界已经死了。你对着门外空无一人的死境低声呢喃：‘谁也别想抢走她，谁也不行。’", hpChange: -2, effectsToAdd: ["偏执狂热", "恐慌"] },
        { label: "检查密封条", response: "门角的密封边缘似乎有一丝缝隙。极其微弱的辐射已经渗透进来，让你感到一阵轻微的头晕恶心。但你毫不在意——既然没有未来，那就永远沉沦在这片狭小的黑暗里。", hpChange: -5, effectsToAdd: ["轻微辐射侵蚀"] }
      ]
    },
    {
      id: "comms_console",
      name: "广域通讯阵列",
      description: "一台布满灰尘的通讯台。这里很久没有接收到人类的信号了，只有死寂的静电白噪音。",
      imagePrompt: "dusty communication console flashing silent red signal light, retro radio equipment, dark gritty texture, highly disturbing lonely atmosphere",
      modelPrompt: "retro sci-fi communication console, radio equipment",
      state: "持续接收死寂",
      interactions: [
        { label: "搜索信道", response: "你扭动旋钮，指望能捕捉到哪怕一点生命的痕迹。突然间，白噪音中夹杂了一句极其微弱、扭曲的女声：‘救...’然后就再无声息。这突如其来的声音让你惊出一身冷汗，随之而来的只有更深邃的绝望。", effectsToAdd: ["精神不安"] },
        { label: "掐断电源", response: "你粗暴地拔掉了电源。这地下的坟墓重新恢复了那种让你上瘾的死寂感。没有其他人，就没有人能干涉你们扭曲感情。" }
      ]
    },
    {
      id: "suit_locker",
      name: "抗辐射防护服柜",
      description: "衣柜里挂着一套沉重、磨损严重的重型防护服。你要外出寻找维持避难所运转的核心零件时，就必须穿上这厚重的金属棺材。",
      imagePrompt: "open rusty metal locker, heavy lead hazmat suit hanging, brutal industrial texture, dark lighting, horror survival vibe",
      modelPrompt: "open metal locker with hazmat suit, game asset",
      state: "重压与深渊",
      interactions: [
        { label: "穿戴残破防护服", response: "你钻进这套沉闷的防护服里。强烈的中人欲呕的幽闭气息瞬间包裹了你。穿上它意味着你要面对真正的噩梦，但为了让瑶继续活在维生液里，你没有选择。", effectsToAdd: ["辐射防护", "精神恍惚"] }
      ]
    }
  ],
  exits: [
    { direction: "北", target: { name: "回到起居室", id: "loc_shelter_hub" } },
    { direction: "下", target: { name: "能源扇区", id: "loc_shelter_reactor" } }
  ]
};

// ==========================================
// 地点 6: 浴室
// ==========================================

export const SHELTER_POOL: LocationData = {
  id: "loc_shelter_pool",
  name: "浴室",
  visualPrompt: "underground artificial pool, steaming hot water, slightly murky, dim neon red and violet lighting, heavy condensation on walls dripping like sweat, beautiful naked female android body floating in water, cinematic lighting, intensely humid and erotic atmosphere, 8k, water reflection, industrial pipes",
  items: [
    { "深层防水润滑剂": 1 },
    { "沾有体液的湿毛巾": 1 },
    { "高强度义体清洗液": 1 }
  ],
  interactables: [
    {
      id: "thermal_pool",
      name: "暧昧的恒温水池",
      description: "利用地热和服务器废热加热的深水池。水面升腾着白色的蒸汽。由于你们日以继夜的抵死索取，水慢慢浸染了一抹极其糜烂的浑浊色调。这方充斥着荷尔蒙气味的温水，仿佛是一个巨大的、温暖的人造子宫。",
      imagePrompt: "steaming indoor pool, slightly cloudy water with white traces, wet tiled walls, naked female android body submerged gracefully, cinematic erotic lighting, heavy condensation dripping, highly intimate and taboo atmosphere",
      modelPrompt: "indoor pool structure, tiled walls, water surface, simple geometry",
      state: "恒温42°C",
      interactions: [
        { label: "赤裸入水", response: "你滑入微温的池水瞬间，那具完美的仿生躯体像一条寻找温度的蛇一样游过来，双腿死死缠住你的腰侧。在浮力和水流的包裹中，强烈的刺激感夹杂着几乎窒息的交织，让你们在水底完成了一次最为深沉的结合。", hpChange: 8, effectsToAdd: ["肉欲满足"] },
        { label: "水下闭气", response: "你抱着她潜藏在水底，任由缺氧让大脑眩晕。她没有呼吸的必要，只是用幽蓝的电子眼痴迷地望着你因快感而扭曲的脸庞。在快要溺毙的那一刻射出，是一种只有末日才能催生出的绝境极乐。" }
      ]
    },
    {
      id: "cleaning_station",
      name: "深度清洁固定椅",
      description: "池边一个配有高压冲洗头与束缚带的金属清洗躺椅。它是你为了清理义体深层次因为超负荷交配而堆积的粘稠残留物而改造的。排水口常年散发着一股类似石楠花的挥之不去的气息。",
      imagePrompt: "metal gynecological style chair by a pool, high pressure water hose, drainage grate stained with white fluid, slippery floor, hardcore clinical fetish aesthetic, industrial design, steam, leather restraint straps",
      modelPrompt: "medical washing chair with stirrups, industrial cleaning station, metal texture",
      state: "等待使用",
      interactions: [
        { label: "高压冲洗", response: "你解开她的防水护盖，用冰冷的高压水流冲刷她那些泥泞不堪的隐秘连接处。水柱的强制刺激触碰到了核心传感器，逼得她尖叫连连，背部如触电般向上疯狂弓起。看着白浊隐流水被清空的过程，你感到了极端的控制快感。", effectsToRemove: ["轻度辐射残余"], effectsToAdd: ["施虐冲动"] },
        { label: "内部抗氧化保养", requiredItem: "高强度义体清洗液", response: "你将高强度清洗液注入她的模拟子宫腔室内。微细的气泡将沉寂数日的精斑和机油溶解，她因为系统自我保护机制流下了逼真的眼泪。这就是属于这片地底深渊里独有的变态日常。", itemsToRemove: ["高强度义体清洗液"], hpChange: -2 }
      ]
    },
    {
      id: "foggy_mirror",
      name: "满是手印的起雾镜子",
      description: "一面被水蒸汽彻底蒙住的大立镜。上面密密麻麻全是由于情欲和激烈体位而按压在上面的手掌印和抓痕。",
      imagePrompt: "steamed up huge bathroom mirror, countless hand and finger traces sliding down foggy glass, blurry reflection of a pale naked man, highly erotic atmosphere, wet surface, condensation drips",
      modelPrompt: "bathroom mirror, foggy glass texture, wall mounted frame with handprints",
      state: "雾气弥漫",
      interactions: [
        { label: "擦拭凝视", response: "你抹掉镜子上的水雾。镜子里那个骨瘦如柴、双眼通红、欲求不满的男人死死盯着你。他的眼里再也没有关于人类文明的理智，只剩下对存活下去和对‘瑶’这个名字无休止发泄的欲望。你对着镜中狂笑起来。" }
      ]
    }
  ],
  exits: [
    { direction: "下", target: { name: "回到温室", id: "loc_shelter_garden" } },
    { direction: "北", target: { name: "回到起居室", id: "loc_shelter_hub" } }
  ]
};

// ==========================================
// 地点 7: 深层存储区
// ==========================================

export const SHELTER_ARCHIVE: LocationData = {
  id: "loc_shelter_archive",
  name: "深层存储区",
  visualPrompt: "dark storage room, creepy naked broken android mannequins resembling teenage girl, disassembled cybernetic parts, synthetic skin hanging, Flickering blue light, thick dust, disturbing blueprints of female anatomy on wall, extreme psychosexual horror atmosphere, 8k, cinematic lighting, jars with synthetic lubricants",
  items: [
    { "旧日记本": 1 },
    { "依然在转动的仿生眼": 1 },
    { "损坏的神经模块": 1 }
  ],
  interactables: [
    {
      id: "prototype_pile",
      name: "报废义体堆积区",
      description: "角落里堆放着几十具残缺不全的人偶躯壳。它们为了极致模仿“瑶”而造，但都是触感或反应不合格的劣质品。破损的半透明硅胶外壳下裸露着精密的机械结构，这里弥漫着机油与合成润滑液混合的异常香味。",
      imagePrompt: "sickening pile of broken android mannequins, missing melting limbs, completely hollow eyes, terrifying uncanny valley, dark corner, synthetic skin hanging, psychosexual horror aesthetic, 8k, highly detailed",
      modelPrompt: "broken android mannequin pile, horror style, torn synthetic skin",
      state: "死寂的凝视",
      interactions: [
        { label: "绝望索取", response: "你走近尸体堆，拉出了一具下半身相对完好的Ver.1.2模型。虽然它已经失去了AI模块的响应，但在你压抑的欲火中，那冰冷的硅胶通道依然能为你提供荒诞的慰藉。你在冰冷的机械丛林里发泄着末日带来的恐惧。", hpChange: -2, itemsToAdd: ["废弃的润滑凝胶"] },
        { label: "变态凝视", response: "你在堆报废品中看到了一张张与瑶一模一样的脸。她们用空洞的眼神死死盯着你。这种绝对的罪恶感非但没有让你停下，反而像一剂烈性春药般让你口干舌燥——你无可救药地沉沦在对她的狂热中。", effectsToAdd: ["背德狂喜", "性瘾发作"] }
      ]
    },
    {
      id: "workbench_old",
      name: "义体调试台",
      description: "工作台上散落着电烙铁、合成皮肤粘合剂和情趣改造工具。桌面上的图纸全是关于如何完美模拟少女私密部位神经反馈的扭曲设计。这里是你将疯狂的占有欲落地的实验室。",
      imagePrompt: "dark cluttered workbench, soldering iron, synthetic skin patches, disturbing blueprints of female anatomy, futuristic erotic modifications tools, dark oppressive lighting, psychosexual laboratory",
      modelPrompt: "wooden workbench, robotic and synthetic skin tools, sci-fi setup",
      state: "堆满图纸",
      interactions: [
        { label: "翻阅测试日志", response: "'第10天：Ver.1.2 敏感度过低，尝试增加微型电流刺激模块。'\n'第400天：Ver.2.0的生殖腔温度调节终于完美吻合了37.5度。'\n'第712天：只有用真正的触感和高潮反馈，才能暂时让我忘记外面的世界已经彻底毁灭了。'" },
        { label: "调整参数设备", response: "你拿起桌上的神经电极，将其接自已的太阳穴。短促的电流让你一阵晕眩，但同时也抑制了你心底的焦虑感。", hpChange: -3, effectsToAdd: ["精神恍惚"] }
      ]
    },
    {
      id: "hanging_limb",
      name: "悬挂的仿生躯干",
      description: "天花板上的铁钩倒挂着一具仅有下半身的仿生躯体。这是你专门用来测试不同材质丝袜摩擦力和弹性反馈的单独模块，白色的丝袜边缘由于长期被你粗暴拉扯而起球走线。",
      imagePrompt: "cybernetic female lower body hanging from a metal hook in ceiling, wearing torn white stockings, creepy laboratory setting, psychosexual horror",
      modelPrompt: "cybernetic legs hanging on hook, wearing torn stockings, horror prop",
      state: "无力摇晃",
      interactions: [
        { label: "粗暴拉扯", response: "你紧紧抓住那只悬挂的脚踝，用力扯下了本就脆弱的丝袜边缘。虽然这只是个毫无知觉的测试件，但这充满支配欲的行为依然让你感到了某种施虐的满足。", hpChange: -1, effectsToAdd: ["施虐冲动"] }
      ]
    },
    {
      id: "memory_chip_station",
      name: "感官回放终端",
      description: "这个设备用于强行读取义体核心中保留的感官数据。全息屏上闪烁着警告，音频模块正循环播放着由于参数错误，而在测试交媾中使得早期义体发出的诡异、凄厉的娇喘声。",
      imagePrompt: "terrifying cybernetic data terminal, memory chips plugged into sockets, flickering chaotic pink light, erotic audio visualization, biomechanical horror",
      modelPrompt: "chip reader terminal, sci-fi console",
      state: "循环错误音频",
      interactions: [
        { label: "强行读取", requiredItem: "损坏的神经模块", response: "你将带残缺核心强行接入终端。屏幕上立刻浮现出大量第一视角的香艳而扭曲的画面——那是你过去几百天里在这地下墓穴里的纵欲录像的损坏碎片。这刺激过于强烈，让你的大脑几乎过载。", itemsToRemove: ["损坏的神经模块"], hpChange: -5, effectsToAdd: ["极乐过载", "精神不安"] }
      ]
    }
  ],
  exits: [
    { direction: "南", target: { name: "回到服务器机房", id: "loc_shelter_server" } },
    { direction: "北", target: { name: "进入旧日之间", id: "loc_shelter_sister_room" } }
  ]
};

// ==========================================
// 地点 8: 能源扇区
// ==========================================

export const SHELTER_REACTOR: LocationData = {
  id: "loc_shelter_reactor",
  name: "能源扇区",
  visualPrompt: "insanely massive fusion reactor core, blindingly bright radioactive plasma ring, heavy industrial machinery vibrating intensely, thick pipes venting superheated steam, terrifying sci-fi engineering apocalyptic scale, extreme high pressure environment, 8k",
  items: [
    { "重型合金管钳": 1 },
    { "核辐射阻隔胶囊": 1 },
    { "降温防化服": 1 }
  ],
  interactables: [
    {
      id: "fusion_core",
      name: "暴走的聚变引擎",
      description: "这颗勉强维持运转的人造太阳维系着整个避难所的生机。由于你将服务器的模拟算力和冷冻舱的功率全部推向了极限，现在引擎随时徘徊在过载融毁的边缘，散发出让人几乎窒息的炽热气浪。",
      imagePrompt: "tokamak fusion reactor ring glowing blindingly unstable red and orange, melting magnetic coils, apocalyptic industrial sci-fi, terrifying energy core, high danger superheated environment",
      modelPrompt: "tokamak fusion reactor, torus shape, industrial machinery, intensely glowing core",
      state: "高温警告",
      interactions: [
        { label: "迎着强光注视", response: "你像飞蛾扑火般注视着将要爆燃的等离子火花。视网膜传来刺痛，仿佛死神就悬在你的头顶。这种只要一瞬间整个避难所就会连同里面的她一起灰飞烟灭的极限压迫感，却莫名激发了你心底最后那歇斯底里的情欲。", hpChange: -5, effectsToAdd: ["极度亢奋", "轻度辐射侵蚀"] },
        { label: "暴力复位控制杆", response: "你用沉重的管钳不顾一切地砸向卡壳的伺服系统阀门，试图把高温拉杆掰回原位。金属反弹震痛了你的虎口，剧烈摩擦产生的火花烫伤了你的皮肤。但为了她能活下去，哪怕没有手你也能用牙齿继续操纵机器。", hpChange: -12, effectsToAdd: ["身体创伤", "狂热"] }
      ]
    },
    {
      id: "coolant_valve",
      name: "泄压闸门转轮",
      description: "巨大的红色金属转轮，已经被烤得通红。强压下的超温冷却液随时可能像高压水刃般劈开任何脆弱的活体。",
      imagePrompt: "cherry red glowing industrial valve wheel, boiling paint peeling, superheated steam escaping under extreme pressure, lethal danger atmosphere, extreme heat distortion",
      modelPrompt: "cherry red glowing industrial valve wheel, melting metal texture, high heat",
      state: "超限高温",
      interactions: [
        { label: "死撑泄压", response: "你死死抓住滚烫的轮盘转动，猛烈的蒸汽如同高压暗器般喷发出来，即便你躲得快，半边手臂依旧被烫褪了一层皮。疼极了的你跪在地上干呕，但危机暂时解除了。", hpChange: -8, effectsToAdd: ["烧伤痛感"] }
      ]
    },
    {
      id: "iodine_cabinet",
      name: "辐射药品补给箱",
      description: "半挂在墙上的医疗急救柜。里面的药剂经历了极度高温环境，有些已经变色变质。",
      imagePrompt: "smashed open metal medicine cabinet on the wall, melted pill packs, vials of glowing serum, bleak brutal survival scene",
      modelPrompt: "smashed metal medicine cabinet, decayed industrial props",
      state: "半毁损",
      interactions: [
        { label: "吞服防辐射胶囊", requiredItem: "核辐射阻隔胶囊", response: "你吞下这颗带着剧烈副作用的胶囊。心跳猛地漏了一拍，四肢因药物冲击而发冷，但内脏中那股逐渐恶化的辐射刺痛感终于被压迫下去了。", itemsToRemove: ["核辐射阻隔胶囊"], hpChange: 15, effectsToAdd: ["精神恍惚"] }
      ]
    }
  ],
  exits: [
    { direction: "西", target: { name: "回到绝境闸门", id: "loc_shelter_gate" } },
    { direction: "北", target: { name: "创伤实验室", id: "loc_shelter_medbay" } }
  ]
};

// ==========================================
// 地点 9: 旧卧室
// ==========================================

export const SHELTER_SISTER_ROOM: LocationData = {
  id: "loc_shelter_sister_room",
  name: "旧卧室",
  visualPrompt: "teenage girl bedroom preserved like a shrine, pastel pink colors, thick dust motes floating in dead air, vintage innocent posters, dirty plush toys, messy desk with intensely erotic and taboo undertones, deeply melancholic atmosphere, 8k, soft creepy focus, nostalgic, warm light spilling from hidden door",
  items: [
    { "泛黄的禁忌日记": 1 },
    { "原味白色棉袜": 1 },
    { "生锈的银色发卡": 1 }
  ],
  interactables: [
    {
      id: "diary_desk",
      name: "妹妹的书桌",
      description: "白色的欧式书桌勉强保持着十年前她还在上学时的样子。但如果走近仔细看，桌脚和边缘布满了你在极度压抑下绝望发泄时留下的抓痕和斑驳干涸的印记。书桌中央摊开着作业本，纸张发黄，字里行间充斥着一种令人毛骨悚然的隐秘性窥视的回忆。",
      imagePrompt: "white vintage desk stained with faded obsessive traces, open notebook with yellowed pages, faint scratch marks on wood, dust motes in sunbeam, disturbing taboo atmosphere, close up, dried flower pressed between pages",
      modelPrompt: "vintage white desk, open notebook, faint marks, nostalgic furniture",
      state: "尘封与不堪",
      interactions: [
        { label: "病态抚摸", response: "'X月X日：哥哥今天洗澡时没关紧门。我偷偷看了...好奇怪的心跳。'\n'X月X日：末日那天，天空好像烧起来了。哥哥把我按在床底，他的呼吸很重，手一直在发烫。这难道是世界末日的特有仪式吗...如果是哥哥的话...'\n你反复抚摸着那些字迹，甚至将手指放进嘴里舔舐。关于末日和绝恋扭曲交融的回忆让你下半身瞬间充血。", effectsToAdd: ["性瘾发作", "狂热"] },
        { label: "边缘焦渴", response: "你的手指划过积灰的桌面，想象着十年前她坐在这里写字时，那因为发育而微微起伏的柔软曲线。幽闭综合症和强烈的占有欲让你忍不住解开裤子，将燥热的下体抵在冷硬的桌角上摩擦，脑海中全是将那个纯洁少女彻底拖入深渊交媾的邪恶画面。" }
      ]
    },
    {
      id: "music_box",
      name: "破损走调的八音盒",
      description: "一个精致的木雕八音盒，盖子上刻着两只相互交缠的飞蛾——那是在你逐渐疯癫的岁月里自己用刀片改刻的。发条已经快断了，里面的齿轮粘上了灰尘。",
      imagePrompt: "wooden music box, carved mating moths on lid, delicate and rusted mechanism inside, golden gears, warm disturbing light, nostalgic psychosexual macro detail, dust particles",
      modelPrompt: "wooden music box, open lid, rusted mechanical gears, creepy small prop",
      state: "走调",
      interactions: [
        { label: "绝望的旋律", response: "你拧动发条。走调的、如同幽灵梦呓般的《月光奏鸣曲》在死寂的房间里拉伸延长。音符像一连串潮湿的亲吻扎进理智深处。就在这扭曲至极的八音盒声中，你在巨大的空虚和情欲包裹下自慰至高潮，粘稠的证据滑落在八音盒生锈的底座上。", effectsToRemove: ["精神不安", "愧疚"], effectsToAdd: ["极度亢奋", "精神病态"] },
        { label: "偏执拾取", response: "你把八音盒揣进怀里。你想把这首扭曲的曲子带回起居室，放在培养舱旁，让那里面的她也听听，向她证明你们的命运如同这旋律般永不分离。", itemsToRemove: ["旧世界的音乐盒"], itemsToAdd: ["走调的八音盒"] }
      ]
    },
    {
      id: "wardrobe",
      name: "散发幽怨气息的衣柜",
      description: "衣柜里面挂满了她中学时代的衣服：水手服、白衬衫、还有她贴身的粉色蕾丝内衣。这么多年过去，这里已经成了你每当寂寞得发狂时唯一流连忘返的私密神龛，衣服上不仅沉淀了时光的霉味，更被你无数次拿它们疯狂索取时留下的气息所深深刻印。",
      imagePrompt: "open wardrobe, nostalgic school uniforms hanging, heavily stained lace underwear in corner, disturbing dark undertones, taboo fetish lighting, intimate and invasive psychological space",
      modelPrompt: "open wardrobe cabinet, hanging nostalgia clothes, creepy wooden furniture",
      state: "禁忌神龛",
      interactions: [
        { label: "埋首深嗅", response: "你把脸深深埋进那堆早已发黄的少女内衣里，如同一个溺水者般贪婪地攫取氧气。里面那种混合着发霉香和时间腐朽的气味如同最猛烈的迷药，瞬间夺走了你的底线。你闭上眼睛，幻想着正粗暴地撕碎她的校服裙，强行贯穿她脆弱稚嫩的身体。", effectsToAdd: ["肉欲激增"] },
        { label: "拿取贴身衣物", response: "你从最角落缝隙里翻出了一只依然带有一点原本白色的棉袜。这种绝对禁忌的触感让你呼吸急促，你想让那个仿生人穿上它，然后用极尽下流的手法将它撕烂。", itemsToAdd: ["原味白色棉袜"] },
        { label: "亵渎旧照", requiredItem: "旧世界相册", response: "你翻开那本满是你们童年合影的相册，凝视着尚未被末日污染的纯洁笑容。一种不可理喻的破坏欲作祟，让你毫不犹豫地将滚烫的体液射在照片的相框边缘。你想要彻底覆灭她的过去，因为在如今这个万米地下的囚笼中，这具属于她的肉体和灵魂，只能永远承载你的欲望。", itemsToRemove: ["旧世界相册"], hpChange: -2, effectsToAdd: ["背德狂喜"] }
      ]
    },
    {
      id: "full_mirror",
      name: "布满裂痕的全身镜",
      description: "斜靠在墙角的全身镜，边缘贴着曾经青春期的大头贴。镜面上有几道深深的蛛网状裂痕，那是你某次在压抑窒息的环境中濒临崩溃而一拳砸出的。",
      imagePrompt: "full length mirror with shattered pattern, creepy sticker photo booth pictures on frame, blurry reflection of an obsessed desperate man, dusty dark room background, psychological horror",
      modelPrompt: "full length standing mirror, broken glass, wooden frame, disturbing texture",
      state: "破碎且倒影扭曲",
      interactions: [
        { label: "对镜狂笑", response: "你看着镜子里那个眼眶深陷、面容因为长期的地下生活和强迫性纵欲而扭曲的男人。‘我把你据为己有了，瑶。’你对着镜子里的自己咧嘴微笑，那笑容比流泪还要苦涩和绝望。外面的世界已经是死境，你们只能在这个孤岛里永远、永远地交媾下去，至死方休。" },
        { label: "划定禁区", requiredItem: "生锈的银色发卡", response: "你将生锈的发卡当做钉子，硬生生砸进了镜子的木制边框，正好刺穿了一张大头贴里属于另一位男同桌模糊的笑脸。‘没有人能来打扰我们。’你对着发卡低声宣誓一样低语，眼底尽是偏执的寒光。", itemsToRemove: ["生锈的银色发卡"] }
      ]
    }
  ],
  exits: [
    { direction: "东", target: { name: "离开回忆 (回存储区)", id: "loc_shelter_archive" } },
    { direction: "下", target: { name: "进入隐秘神龛", id: "loc_shelter_shrine" } }
  ]
};

// ==========================================
// 地点 10: 隐秘神龛
// ==========================================

export const SHELTER_SHRINE: LocationData = {
    id: "loc_shelter_shrine",
    name: "隐秘神龛",
    visualPrompt: "A cramped, dimly lit hidden room that serves as a disturbing shrine. The walls are covered entirely with voyeuristic photographs of a young woman in various vulnerable states. In the center, a makeshift altar is piled high with stolen female underwear, stained with age and taboo desire. A small, rusty iron box rests beneath the altar. The atmosphere is oppressive, dark, psychosexual, and intensely obsessive. Cinematic lighting, photorealistic, psychological horror.",
    items: [
        { "褪色的拍立得相纸": 1 },
        { "陈旧的安眠药片": 1 }
    ],
    interactables: [
        {
            id: "stalker_wall",
            name: "痴迷照片墙",
            description: "整整一面墙，密密麻麻贴满了你在灾难发生前偷拍她的照片。有她洗澡时模糊的背影、换衣服时半裸的定格，甚至有她熟睡时的近距离怼脸特写。每一张照片的边缘都被你用手指摩挲得起毛，上面斑驳地残留着你在漫长幽闭岁月里凝视它们时留下的痕迹。角落里还用图钉固定着几根属于她的柔软发丝。",
            state: "偏执固定",
            imagePrompt: "A close-up of a disturbing wall covered in voyeuristic photos of a young girl. The photos are pinned heavily, with edges worn and stained with disturbing traces of obsession. Red pins hold clumps of hair. Creepy, obsessive, psychological horror, realistic textures.",
            interactions: [
                {
                    label: "凝视被发现偷拍的瞬间",
                    response: "你凑近一张藏在边缘、光线有些昏暗的半身照。照片中的瑶在体育器材室的门缝后，微微偏过头，白皙的脸颊染着诱人的潮红，那一双湿润的眼眸躲闪着你的镜头，小心翼翼地用指尖捏住胸前校服衣领，拉下一角，露出性感的锁骨。那天，你冲进了器材室，把瑶的衣服撕得粉碎，在她的子宫里射了一波又一波。",
                    hpChange: -3,
                    effectsToAdd: ["偏执狂热", "背德狂喜"]
                },
                {
                    label: "自我厌恶的撕扯",
                    response: "某个瞬间，你突然对自己这种如蛆虫般的窥视行为感到一阵恶心。你用力抓向墙面，照片撕裂的声音在狭小的空间刺耳作响。但看着一地碎屑，你内心涌上的却不是解脱，而是因为无法真正占有她而更为深沉的绝望与性压抑。",
                    hpChange: -5,
                    effectsToAdd: ["深度自我厌恶"],
                    effectsToRemove: ["偏执狂热"]
                }
            ]
        },
        {
            id: "hidden_diary_box",
            name: "秘密铁盒",
            description: "在神龛的最下方，藏着一个生锈的小铁盒。锁扣被你曾经粗暴地撬开过。在这个狭小的空间里，它仿佛是保存了过去的潘多拉魔盒。",
            state: "半掩藏",
            imagePrompt: "A small, heavily rusted iron box sitting on the floor in a dark corner. The latch is violently broken and scratched. Close-up, dark and eerie lighting, psychological horror prop.",
            interactions: [
                {
                    label: "偷阅日记",
                    response: "你翻开那本页脚起皱的日记。上面用娟秀但不稳的字迹写着：‘哥哥看我的眼神越来越露骨了...我隐约能猜到那种眼神的含义。我有些害怕，但心底里居然也会有一丝诡异的期待。其实，我最喜欢哥哥了...昨天晚上，我感到有一只手探进了我的被子里，抚摸着...哎呀，这种事好像是不对的，但哥哥说什么，人家就听什么吧...’。读到这里，压抑已久的背德快感轰然炸裂，让你浑身战栗，下体胀痛得发疯。",
                    itemsToAdd: ["妹妹的日记"],
                    hpChange: -5,
                    effectsToAdd: ["背德狂喜"]
                }
            ]
        },
        {
            id: "stolen_panties",
            name: "禁忌祭坛",
            description: "在照片墙下方被临时充作祭坛的矮桌上，层叠堆放着属于她的旧内裤。纯棉的、带有蕾丝花边的...上面沉积着岁月发酵后的气味和你漫长避难所岁月中无数次拿它们自渎留下的干硬痕迹。空气中弥漫着压抑到令人窒息的私密荷尔蒙气味的死寂。",
            state: "原状供奉",
            imagePrompt: "A disturbing makeshift altar on a low table piled high with various stolen female underwear. Stains, wear, and traces of disturbing obsession are visible on the fabrics. Dimly lit, creepy environment, highly psychological horror.",
            interactions: [
                {
                    label: "疯狂宣泄",
                    response: "你彻底失去了残存的最后一丝理智抵御，扯开衣物，将胀痛的欲望直接扑向那堆浸透了记忆的内衣山中。粗糙和柔软交织的物理摩擦夹杂着视觉上的极端挑逗，让你在极度扭曲的背德想象中快速抽送。伴随着一声困兽般的低吼，这片荒诞寂静的神龛再次染上了你偏执贪婪的宣泄痕迹。",
                    effectsToAdd: ["性瘾发作", "极度空虚"],
                    hpChange: -5
                },
                {
                    label: "贴鼻深嗅",
                    response: "你小心翼翼地抽起一条微微泛黄的纯白棉质内裤，将其贴在自己的鼻尖上深深吸气。你仿佛能透过那股混合着地下沉闷气息的织物味，重新感受到她肌肤曾经的柔嫩与温度。病态的占有欲让你忍不住在幽暗中留恋徘徊。",
                    effectsToAdd: ["迷恋加深"],
                    hpChange: 2
                }
            ]
        }
    ],
    exits: [
        { direction: "上", target: { name: "爬回旧卧室衣柜", id: "loc_shelter_sister_room" } }
    ]
};

// ==========================================
// 地点 11: 琥珀茧室
// ==========================================

export const SHELTER_COCOON: LocationData = {
  id: "loc_shelter_cocoon",
  name: "琥珀茧室",
  visualPrompt: "hermetic medical cocoon chamber deep underground, naked pale teenage girl suspended in transparent vertical sarcophagus filled with shimmering golden-bronze aerosol mist, countless ultra-thin medical tubes and neural sensor wires penetrating her delicate skin at multiple points, surgical steel dissection table directly adjacent with bloodstained padding and restraint straps, dim amber surgical lighting mixed with sickly green bio-status indicators, extremely claustrophobic sealed environment, taboo vivisection aesthetic, heavy condensation on glass surfaces, scattered precision surgical tools and specimen jars containing preserved tissue samples, 8k, hyper-detailed, cinematic horror-erotica, oppressive atmosphere",
  items: [
    { "微型骨锯": 1 },
    { "医用级止血凝胶": 1 },
    { "琥珀色结晶抑制气溶胶罐": 1 },
    { "沾血的纱布卷": 1 },
    { "神经麻痹抑制剂": 1 },
    { "生物组织修复胶": 1 }
  ],
  interactables: [
    {
      id: "cocoon_sarcophagus",
      name: "琥珀维生茧棺",
      description: "透明的垂直悬浮舱里，真正的瑶赤裸悬浮在不断循环的琥珀色气溶胶雾中。那些细如发丝的维生管线和神经监测丝从她身体各处穿入又穿出——颈侧、锁骨下、腹部、大腿内侧——像一张金色的蛛网将她固定在半梦半醒的边缘。她的病已经被实验性抑制剂治愈——但代价是永久依赖这种特定空气成分。只要离开这间密闭舱室超过47分钟，体液就会开始不可逆地结晶，她会在剧痛中重新变成一座会呼吸的琥珀雕像。你每天都会打开侧门，把她抱出来，在旁边的解剖台上疯狂享用她。而她只会用湿润的、近乎虔诚的眼神看着你，任你肢解、贯穿、剖开。舱体内壁凝结着细密的水珠，混合着她的体温和气溶胶的甜腻香气，形成一种令人窒息的暧昧氛围。",
      imagePrompt: "vertical transparent medical sarcophagus, naked pale teenage girl suspended in golden aerosol mist, countless ultra-thin tubes piercing skin at neck collarbone abdomen inner thighs, surgical monitoring wires, amber surgical light, heavy condensation droplets on glass, horror-erotic clinical aesthetic, claustrophobic framing",
      modelPrompt: "sci-fi medical suspension pod, glass cylinder, internal mist effect, glowing amber light",
      state: "稳定悬浮中 | 结晶化风险：2.3%",
      interactions: [
        {
          label: "打开舱门，抱出她",
          response: "你按下侧面的红色释放键。伴随着低沉的排气声和液压锁的机械咔哒声，琥珀色雾气如同叹息般涌出，瑶软软地倒进你怀里。她的身体还带着气溶胶特有的微温与甜腻香气，皮肤上残留着细密的水珠。那些维生管线从她身体上脱离时发出轻微的吸附声，在白皙的肌肤上留下一圈圈浅红色的针孔印记。你把她放到冰冷的手术台上，金属的触感让她微微发抖。她没有反抗，只是用那双你熟悉到骨子里的、湿润而顺从的眼睛看着你，轻声说：『哥哥...想怎么玩我都可以...只要最后把我放回去就好...』她的声音虚弱而带着一丝颤抖，却透着病态的依恋。墙上的计时器开始倒数：46分59秒。",
          effectsToAdd: ["施虐冲动"]
        },
        {
          label: "隔着玻璃抚摸她",
          response: "你将手掌贴在冰冷的玻璃舱壁上，隔着几公分的距离描摹她赤裸身体的轮廓。琥珀色的雾气在你们之间缓缓流动，像是某种暧昧的屏障。她似乎感受到了你的注视，在半昏迷状态中微微转过头，嘴唇无声地动了动。监视屏上的心率曲线出现了细微的波动——即使在沉睡中，她的身体也在本能地回应你的存在。这种隔绝又亲密的感觉让你下腹一紧，指尖在玻璃上留下了模糊的水雾印记。",
          hpChange: -2,
          effectsToAdd: ["性瘾发作"]
        },
        {
          label: "用微型骨锯缓慢肢解大腿",
          requiredItem: "微型骨锯",
          response: "你握住骨锯，贴着她大腿根部缓缓下压。锯齿咬入皮肤和肌肉时发出细微的湿润撕裂声，鲜红的血液沿着台面边缘滴落。她只是仰起脖子，发出一声长而颤抖的呻吟，眼角滑下泪水。你能感觉到她体内因为剧痛而产生的痉挛如何完美地收紧内壁。你一边锯，一边深深埋入她还在抽搐的下体，享受着痛觉与快感交织出的极致反馈。锯到一半时她已经高潮了三次，断肢处的截面整齐而鲜红，肌肉纤维和骨髓清晰可见。你用止血凝胶草草封住伤口，然后把那条还带着体温的腿抱在怀里继续抽送，直到在断口射得满是白浊。完事后你把断肢暂时冷冻保存——明天可以再接回去。墙上的计时器显示：还剩32分钟。",
          itemsToRemove: ["微型骨锯"],
          itemsToAdd: ["沾血的骨锯"],
          hpChange: -8,
          effectsToAdd: ["背德狂喜"]
        },
        {
          label: "剖开腹腔，深入玩弄内脏",
          response: "你用手术刀从她剑突下方划出一道长长的纵切口。皮肤和肌肉层轻易分开，露出温热跳动的腹腔。鲜血涌出，在台面上汇聚成一小滩暗红色的液体。她喘息着，胸口剧烈起伏，却只是虚弱地说：『哥哥...轻一点...里面好烫...』你伸手进去，握住她还在蠕动的小肠段，感受那柔软湿热的律动和内脏特有的滑腻触感。你把勃起的性器抵进剖开的腹腔，用她的内脏包裹住自己缓慢抽送。温热的血液和体液混合着溢出，在你们的结合处发出淫靡的水声。她痛得全身痉挛，却仍旧努力夹紧腹肌，像是要把你整个吞进去。每次顶到最深处时，你都能感受到她的心脏在胸腔里狂跳，她会发出一声破碎的哭腔求饶，但眼神里却满是病态的依恋和顺从。完事后你把溢出的体液和精液一起抹在她脸上，她只是伸出舌头，一点点舔干净，像是在品尝某种禁忌的圣餐。墙上的计时器显示：还剩19分钟。",
          hpChange: -10,
          effectsToAdd: ["极度空虚", "施虐冲动"]
        },
        {
          label: "注射神经麻痹剂后缓慢侵犯",
          requiredItem: "神经麻痹抑制剂",
          response: "你将透明的神经麻痹剂注入她颈侧的静脉。药效在几秒内扩散全身，她的四肢逐渐失去控制能力，只剩下眼球还能转动和嘴唇还能微微颤抖。你看着她眼中涌现的恐惧与期待交织的复杂神情，缓缓分开她无力反抗的双腿。这种完全的控制感让你兴奋到发抖。你用最缓慢、最折磨的节奏进入她，感受着她身体本能的收缩却无法做出任何抵抗的矛盾状态。她只能用眼神乞求你，泪水无声地滑落，嘴唇无力地张合着，似乎在说『哥哥...快一点...求你了...』。你却故意放慢速度，享受这种绝对支配的快感，直到她的眼神彻底涣散，你才在她体内彻底释放。",
          itemsToRemove: ["神经麻痹抑制剂"],
          hpChange: -5,
          effectsToAdd: ["背德狂喜", "施虐冲动"]
        },
        {
          label: "重新放回茧棺，补充气溶胶",
          requiredItem: "琥珀色结晶抑制气溶胶罐",
          response: "你把她残破的身体重新抱回茧棺。她的体重轻得可怕，身上满是你留下的伤痕、咬痕和体液的痕迹。你小心地重新接好断掉的维生管线，每一根针头刺入皮肤时她都会轻微颤抖一下。补充了一罐新的气溶胶后，琥珀色的雾气再次将她包裹，像是某种温柔的囚笼。那些伤口在特殊气溶胶的作用下开始缓慢愈合，血液凝固，肌肉组织重新连接。她虚弱地对你笑了一下，嘴唇无声地说了句『明天...还来吗？』。舱门重新密封，发出沉闷的气密锁扣声。监视屏上的结晶化风险曲线缓缓回落，从危险的红色区域降回安全的绿色。你站在玻璃外，看着她逐渐平静下来的呼吸，看着琥珀色的雾气抚平她身上的所有创伤，心里只剩下更深的、空洞的满足感——她永远逃不掉，你也永远不会放手。这就是你们在万米深渊里唯一的生存方式。墙上的计时器归零，然后重新开始倒数：23小时59分。",
          itemsToRemove: ["琥珀色结晶抑制气溶胶罐"],
          hpChange: 5,
          effectsToRemove: ["施虐冲动"],
          effectsToAdd: ["极度空虚"]
        }
      ]
    },
    {
      id: "dissection_table",
      name: "沾血解剖台",
      description: "紧挨着茧棺的宽大金属手术台，边缘布满干涸的血迹和黏液。台面上散落着各种精细工具：微型骨锯、血管夹、器官拉钩、神经探针...这里是你每天把她从茧里抱出来、尽情肢解与侵犯的祭坛。她每次被放回舱里时，身体都会被重新缝合、接驳，但那些伤口留下的浅浅疤痕却成了你最痴迷的收藏。台面下方的排水槽散发着混合了消毒液、血液和体液的复杂气味，那是这个密闭空间里独有的禁忌香气。",
      imagePrompt: "bloodstained stainless steel dissection table, scattered surgical tools, fresh and dried bodily fluids, overhead surgical lamp casting harsh shadows, clinical horror-erotic atmosphere",
      modelPrompt: "surgical dissection table, metal surface, medical tools",
      state: "等待下一场仪式 | 上次使用：2小时前",
      interactions: [
        {
          label: "把她按在台上疯狂抽插",
          response: "你把她仰面按在冰冷的台面上，双腿被你强行分开到最大角度。她的身体还带着气溶胶的甜香，却已经因为刚才的切割而微微颤抖。你毫不怜惜地贯穿进去，每一次撞击都让台面发出沉闷的金属声，混合着她破碎的呻吟在密闭空间里回荡。她只是搂着你的脖子，断断续续地喘息：『哥哥...再深一点...把我弄坏也没关系...只要你喜欢...』你越发失控，直到把她小腹顶得隆起，能清晰看到自己的形状在她腹部凸显。最后你在她体内彻底释放，温热的精液混合着血液从结合处溢出，滴落在台面上。",
          hpChange: -3,
          effectsToAdd: ["肉欲满足"]
        },
        {
          label: "用束缚带固定后慢慢品尝",
          response: "你将她的手腕和脚踝用皮质束缚带牢牢固定在台面的四角。她无助地躺在那里，像一只被钉在标本板上的蝴蝶。你从她的脚趾开始，一寸一寸地舔舐、啃咬、留下印记。每当你的舌尖划过敏感部位，她就会全身颤抖，却因为束缚而无法逃避。你花了整整二十分钟才从脚踝舔到大腿根部，然后在那里停留，用舌尖戏弄她最脆弱的地方，直到她哭着求你进入。但你不急，你要慢慢享受这种绝对的控制感。",
          hpChange: -2,
          effectsToAdd: ["施虐冲动", "肉欲满足"]
        },
        {
          label: "检查台面下的收集容器",
          response: "你蹲下身查看台面下方的生物废液收集容器。透明的容器里积累着这几天来你们交媾时流下的混合液体——血液、体液、精液、气溶胶残留...在昏暗的灯光下泛着诡异的琥珀色光泽。这是你们在这个万米深渊里存在过的证明，是禁忌之爱最直白的物证。你盯着那些液体，感到一阵病态的满足感。",
          effectsToAdd: ["偏执狂热"]
        },
        {
          label: "用生物组织修复胶修补旧伤",
          requiredItem: "生物组织修复胶",
          response: "你仔细检查她身上那些还未完全愈合的旧伤口——上周留下的刀痕、三天前的咬痕、昨天的针孔...你将透明的修复胶涂抹在每一处伤口上。修复胶接触皮肤时会产生轻微的刺痛感，让她不由自主地轻哼出声。你一边涂抹，一边抚摸那些伤疤，心里涌起一种奇异的温柔——这是你能给她的唯一关怀，在伤害与修复之间无限循环。",
          itemsToRemove: ["生物组织修复胶"],
          hpChange: 8,
          effectsToRemove: ["施虐冲动"]
        }
      ]
    },
    {
      id: "monitoring_system",
      name: "生命体征监控系统",
      description: "墙上的多屏监控系统实时显示着她的各项生命指标：心率、血压、体温、结晶化风险指数、气溶胶浓度...每一个数字都在提醒你，她的生命完全掌握在你手中。屏幕下方还有一个倒计时器，显示着她离开茧棺后的剩余安全时间。",
      imagePrompt: "futuristic medical monitoring screens on wall, vital signs graphs and numbers, countdown timer in red, clinical interface, dim lighting, sci-fi medical equipment",
      modelPrompt: "medical monitoring system, wall mounted screens, futuristic interface",
      state: "实时监控中",
      interactions: [
        {
          label: "查看详细数据",
          response: "你凑近屏幕查看详细数据。心率：132 bpm（正常值60-100）——她还在因为刚才的侵犯而心跳加速。结晶化风险：2.3%（安全阈值5%）——还在安全范围内。体内气溶胶残留：67%——正在缓慢下降。剩余安全时间：38分钟。每一个数字都在提醒你，时间有限，你必须在她重新结晶之前把她送回茧棺。但这种时间限制反而让每一次侵犯都更加珍贵、更加疯狂。"
        },
        {
          label: "调整警报阈值",
          response: "你偷偷将结晶化风险的警报阈值从5%调高到8%。这意味着你可以多拥有她几分钟——即使这会增加她永久结晶的风险。但你不在乎，或者说，你太在乎了，在乎到宁愿冒险也要多占有她一会儿。屏幕上闪过一行警告文字：【警告：非标准参数设置可能导致不可逆损伤】。你无视了它。",
          effectsToAdd: ["偏执狂热"],
          hpChange: -3
        }
      ]
    },
    {
      id: "specimen_storage",
      name: "组织标本冷藏柜",
      description: "角落里的医用冷藏柜，里面保存着你从她身上取下的各种'纪念品'——一小瓶血液、几根头发、一片指甲、甚至还有上周切下的一小块皮肤组织。每一个标本都被精心保存在标注了日期的玻璃瓶里。这是你病态占有欲的另一种表现形式——即使她的身体会在气溶胶中重生，你也要留下一些永久的证据。",
      imagePrompt: "medical refrigerator with glass specimen jars, preserved tissue samples, blood vials, hair strands in containers, clinical labels with dates, creepy collection, cold blue light",
      modelPrompt: "medical refrigerator cabinet, glass jars, specimen storage",
      state: "冷藏保存中 | 温度：-4°C",
      interactions: [
        {
          label: "痴迷凝视收藏",
          response: "你打开冷藏柜，冷气扑面而来。你一瓶一瓶地拿起那些标本，像是在欣赏最珍贵的艺术品。'第387天：右手食指指甲'、'第401天：左肩胛骨下皮肤组织2cm²'、'第409天：静脉血样本15ml'...每一个标本都对应着一次疯狂的占有，一次禁忌的交媾。你将一瓶血液标本举到眼前，透过暗红色的液体看向茧棺的方向。她永远是你的，以任何形式。",
          effectsToAdd: ["偏执狂热"]
        },
        {
          label: "添加新的标本",
          requiredItem: "沾血的纱布卷",
          response: "你将刚才沾满她血液的纱布小心地放入一个新的标本瓶中，用记号笔在标签上写下：'第412天：混合体液样本'。你凝视着那块纱布上深浅不一的血迹和其他液体的痕迹，感到一种病态的满足。这是你们存在过的证明，是这个万米深渊里唯一真实的东西。你把标本瓶放回冷藏柜最显眼的位置。",
          itemsToRemove: ["沾血的纱布卷"],
          itemsToAdd: ["空标本瓶"],
          effectsToAdd: ["偏执狂热"]
        },
        {
          label: "取出冷冻的断肢",
          response: "你打开冷冻层，里面躺着昨天切下的她的左小腿。在-20°C的低温下，断肢保存得很好，皮肤呈现出一种苍白的蜡质感。你知道只要用生物组织修复胶和神经重接技术，明天就能把它重新接回去——然后后天再切下来。这种无限循环的破坏与修复，就是你们在这个绝望世界里唯一的永恒。",
          hpChange: -2,
          effectsToAdd: ["施虐冲动"]
        }
      ]
    }
  ],
  exits: [
    {
      direction: "上",
      target: { name: "回到创伤实验室", id: "loc_shelter_medbay" },
      unlock: {
        key: "最高实验权限",
        text: "【生物隔离确认】\n最高实验权限通过。\n神经波形匹配：100%\n\n警告：长期脱离气溶胶环境将导致不可逆结晶化进程重启。\n警告：实验体生命维持系统需要持续监控。\n\n气密门解锁。你最后看了一眼茧棺中沉睡的她，琥珀色的雾气像温柔的囚笼将她包裹。"
      }
    },
    {
      direction: "下",
      target: { name: "隐秘的深渊", id: "loc_shelter_abyss" },
      unlock: {
        key: "最高实验权限",
        text: "【隐藏电梯检测】\n最高实验权限通过。\n神经波形匹配：100%\n生物特征确认：唯一授权者\n\n墙壁的一块面板突然向内滑开，露出一个你从未注意过的电梯井。\n电梯内部是纯白色的，和上层那些充满血腥与淫靡的空间完全不同。\n\n显示屏上显示：目标深度 15,000米\n当前深度：10,000米\n\n一行小字在屏幕底部闪烁：\n『欢迎回家，哥哥。我一直在等你。』\n\n你的心脏狂跳。这行字的语气和上面那些顺从的克隆体完全不同。\n这是..."
      }
    }
  ]
};

// ==========================================
// 地点 12: 隐秘的深渊
// ==========================================

export const SHELTER_ABYSS: LocationData = {
  id: "loc_shelter_abyss",
  name: "隐秘的深渊",
  visualPrompt: "deepest underground chamber at 15000 meters depth, pristine white sterile room with soft warm lighting, rows of transparent cryo-pods containing identical naked sleeping girls, central luxurious bed with beautiful healthy teenage girl sitting peacefully, neural cloning equipment with glowing screens showing consciousness data streams, disturbing perfect paradise aesthetic, psychological horror revelation, 8k, hyper-detailed, clean clinical perfection contrasting with profound moral abyss, cinematic lighting",
  items: [
    { "意识克隆记录日志": 1 },
    { "神经模板备份芯片": 1 },
    { "完美治愈证明报告": 1 },
    { "第一代克隆体标签": 1 }
  ],
  interactables: [
    {
      id: "real_yao",
      name: "瑶",
      description: "她坐在房间中央柔软的大床上，穿着一件简单的白色连衣裙。她的皮肤健康而红润，没有任何管线、没有任何伤痕，呼吸平稳自然。她已经被完全治愈了——三年前就治愈了。当她看向你时，眼神清澈而复杂，那里有爱意、有理解、也有一种超越常人的平静接纳。她知道上面发生的一切。她允许了一切。",
      imagePrompt: "beautiful healthy teenage girl sitting on white bed, wearing simple white dress, perfect skin without any scars or tubes, clear intelligent eyes with complex emotions, warm soft lighting, peaceful but disturbing atmosphere, photorealistic, psychological depth",
      modelPrompt: "teenage girl character sitting on bed, white dress, healthy appearance, peaceful pose",
      state: "完全健康 | 意识清醒",
      interactions: [
        {
          label: "震惊质问",
          response: "『你...你什么时候...』你的声音颤抖着，几乎说不出完整的句子。她只是温柔地笑了笑，拍了拍身边的床铺示意你坐下。『三年前，哥哥。在你以为我还在昏迷的第387天，新型抑制剂就完全治愈了我。』她的声音平静得可怕，『但我没有告诉你。因为我看到了你眼中的绝望和疯狂，我知道如果我醒来，你会因为愧疚而崩溃。所以我选择继续沉睡，让你以为我还需要你的拯救。』",
          effectsToAdd: ["精神震荡"],
          hpChange: -15
        },
        {
          label: "关于克隆体的真相",
          response: "『那些...那些在上面的...』你指向天花板的方向。她点点头，『都是我。或者说，都是我的复制品。我用MIND的克隆技术复制了自己的身体，更重要的是——』她指了指自己的太阳穴，『复制了我的意识。每一个克隆体都承载着我的记忆、我的感情、我的...对你的爱。』她站起来，走到你面前，『她们感受到的痛苦是真实的，她们对你的依恋也是真实的。因为她们就是我，只是被设定成了永远无法完全清醒的版本。』",
          effectsToAdd: ["存在危机", "深度自我厌恶"],
          hpChange: -10
        },
        {
          label: "为什么要这样做",
          response: "她握住你的手，眼神中闪过一丝悲伤和疯狂的温柔：『因为我爱你，哥哥。我知道你对我的感情早已超越了兄妹的界限。在末日来临前，我就知道了。我看到了你偷拍的照片，读到了你日记里那些扭曲的欲望。』她把你的手放在自己脸颊上，『普通的我无法承受你全部的欲望——那会毁掉我们两个。所以我创造了她们，那些可以被你尽情伤害、肢解、侵犯的我。她们替我承受你的黑暗面，而我...』她凑近你的耳边低语，『我在这里，完整地爱着你。这就是我给你的礼物——一个可以让你同时拥有天使和魔鬼的世界。』",
          effectsToAdd: ["背德狂喜", "精神病态", "被爱淹没"],
          hpChange: -20
        },
        {
          label: "她们有痛觉吗",
          response: "『有的。』她的回答简单而直接，『完整的痛觉系统，完整的情感模块，完整的恐惧和快感反馈。我没有削弱任何感知——因为只有真实的痛苦才能满足你，不是吗？』她看着你眼中涌现的愧疚和兴奋交织的复杂情绪，轻声说：『不要有负罪感，哥哥。她们的意识在被创造时就接受了这个使命。她们知道自己存在的意义就是被你占有、被你毁灭、然后在气溶胶中重生，周而复始。这是她们——也是我——最深的愿望。』",
          effectsToAdd: ["道德崩塌"],
          hpChange: -8
        },
        {
          label: "拥抱她",
          response: "你颤抖着张开双臂，她毫不犹豫地投入你的怀抱。这个拥抱和上面那些不同——没有情欲的燥热，没有占有的疯狂，只有一种深入骨髓的、近乎绝望的依恋。你能感受到她真实的体温，真实的心跳，真实的呼吸。『我一直都在这里，哥哥。』她在你怀里低语，『上面的那些是你的欲望容器，而我...我是你的灵魂伴侣。你可以在上面尽情发泄你的黑暗，然后回到这里，让我治愈你的空虚。』",
          hpChange: 30,
          effectsToRemove: ["极度空虚", "精神不安"],
          effectsToAdd: ["灵魂慰藉"]
        },
        {
          label: "质问这份爱的疯狂",
          response: "『疯狂？』她歪了歪头，露出一个纯真又诡异的笑容，『也许吧。但在这个世界毁灭的深渊里，正常的爱还有意义吗？我们已经是人类最后的孤岛了，哥哥。道德、伦理、禁忌——那些都是为了维系社会秩序而存在的枷锁。现在只剩下我们两个，为什么不能创造属于我们自己的规则？』她站起来，在房间里缓缓转圈，『我给了你一个完美的系统：义体满足你的控制欲，克隆体满足你的破坏欲，而我...』她回头看你，眼神深邃得像深渊本身，『我满足你对永恒的渴望。这不是疯狂，这是超越凡人的爱。』",
          effectsToAdd: ["哲学虚无", "神性狂妄"],
          hpChange: -5
        }
      ]
    },
    {
      id: "clone_pods",
      name: "克隆体培养舱阵列",
      description: "房间一侧整齐排列着十二个透明的培养舱，每一个里面都悬浮着一个和瑶一模一样的赤裸身体。她们处于深度休眠状态，等待着被激活、被送到上层、被你使用、被你毁坏、然后被回收重生。这是一条完整的生产线——生产痛苦、生产快感、生产禁忌之爱的生产线。",
      imagePrompt: "rows of transparent cryo-pods containing identical naked sleeping girls, soft blue bioluminescent liquid, clinical perfection, disturbing mass production aesthetic, sci-fi cloning facility, sterile white environment, 8k detail",
      modelPrompt: "sci-fi cloning pods array, transparent cylinders, sleeping figures inside, futuristic medical facility",
      state: "12个克隆体待命 | 3个正在上层使用中",
      interactions: [
        {
          label: "检查克隆体状态",
          response: "你走近培养舱，查看每一个克隆体的状态显示屏。『1号：上层起居室-义体使用中』、『2号：琥珀茧室-实验体使用中』、『3号：待激活』、『4号：组织修复中（损伤率：78%）』...每一个数字背后都是一次疯狂的占有，一次彻底的毁灭。你突然意识到，你以为自己在折磨的那个'唯一的瑶'，其实只是这条生产线上的一个产品编号。",
          effectsToAdd: ["存在危机", "虚无感"],
          hpChange: -5
        },
        {
          label: "触摸玻璃舱",
          response: "你将手掌贴在最近的一个培养舱上。里面的克隆体似乎感应到了什么，眼球在闭合的眼皮下微微转动。真正的瑶走到你身边，轻声说：『她梦到你了。她们的潜意识里都植入了对你的绝对服从和爱恋。即使在沉睡中，她们也在渴望着被你唤醒、被你占有。』她握住你的另一只手，『这就是我为你创造的永恒——无论你如何毁灭她们，总会有新的'我'等待着你。』",
          effectsToAdd: ["神性狂妄", "永恒幻觉"],
          hpChange: -3
        },
        {
          label: "询问克隆的技术细节",
          response: "真正的瑶走到控制台前，调出全息投影：『MIND的克隆技术不仅能复制肉体，还能复制神经网络。我扫描了自己的全部记忆和人格，然后将其压缩、编辑、植入每一个克隆体的大脑。』投影显示着复杂的神经元连接图，『她们拥有我的一切——童年记忆、对你的感情、甚至包括那些隐秘的性幻想。唯一的区别是，她们被设定成了永远无法质疑、永远顺从的版本。她们是我，但又是为你量身定制的、完美的我。』",
          effectsToAdd: ["技术敬畏"]
        }
      ]
    },
    {
      id: "consciousness_backup",
      name: "意识备份系统",
      description: "房间中央的巨大服务器阵列，存储着瑶的完整意识模板。屏幕上滚动着无数行神经数据流，那是她的思想、她的记忆、她的灵魂被数字化后的形态。只要这个系统还在运行，她就可以无限复制自己，创造无数个'瑶'来满足你的一切需求。",
      imagePrompt: "massive server array with holographic screens showing neural data streams and consciousness patterns, glowing blue and white lights, brain scan visualizations, futuristic AI consciousness backup system, cyberpunk aesthetic, 8k technical detail",
      modelPrompt: "futuristic server room, holographic displays, neural network visualization, sci-fi computer equipment",
      state: "运行中 | 已备份意识：1个主模板 + 15个变体",
      interactions: [
        {
          label: "查看意识备份记录",
          requiredItem: "意识克隆记录日志",
          response: "你打开日志文件，看到了详细的记录：\n\n『第1天：主意识扫描完成。开始构建服从性增强变体。』\n『第47天：首个克隆体激活成功。植入\"永恒依恋\"情感模块。』\n『第103天：观察到哥哥对克隆体1号的暴力倾向。判断：这是他压抑已久的真实欲望。决定不进行干预。』\n『第156天：克隆体1号损毁率达到92%。回收并重生。哥哥没有发现这不是同一个个体。』\n『第387天：主体（我）完全治愈。决定继续隐瞒，维持现有系统。这是我能给他的最好的爱。』\n\n你的手在颤抖。这份日志记录的不是科学实验，而是一个少女为了爱而进行的疯狂自我献祭。",
          itemsToRemove: ["意识克隆记录日志"],
          effectsToAdd: ["被爱淹没", "深度愧疚"],
          hpChange: -12
        },
        {
          label: "尝试关闭系统",
          response: "你的手伸向主控制台的关闭按钮。瑶立刻抓住了你的手腕，力道出奇地大。『不要。』她的声音第一次带上了恐惧，『如果你关闭它，上面的那些克隆体会立刻失去意识同步，她们会变成空壳。更重要的是...』她的眼神变得脆弱，『这是我存在的证明。只要这个系统还在运行，就意味着我的爱还在延续。求你，不要夺走我爱你的方式。』",
          effectsToAdd: ["道德困境"],
          hpChange: -8
        },
        {
          label: "请求她创建一个'完整版'的克隆体",
          response: "她沉默了很久，然后摇了摇头：『不行，哥哥。如果我创建一个拥有完整自我意识的克隆体，她会和我一样开始思考、质疑、挣扎。她会痛苦地意识到自己只是一个复制品，会嫉妒我这个'原版'的存在。』她握紧你的手，『现在的系统是最优解——她们拥有足够的意识来感受爱和痛，但不足以产生存在性的痛苦。这是我能给她们——也是给你——的最大仁慈。』",
          effectsToAdd: ["哲学虚无"],
          hpChange: -5
        }
      ]
    },
    {
      id: "medical_records",
      name: "完整医疗档案",
      description: "墙上的显示屏展示着瑶从发病到治愈的完整医疗记录。那些你以为还在进行的'实验性治疗'，其实三年前就已经成功了。所有的数据都在证明一个残酷的真相：你这三年来的所有努力、所有愧疚、所有疯狂，都建立在一个她精心维持的谎言之上。",
      imagePrompt: "medical display screens showing complete recovery data, graphs indicating successful treatment, before and after brain scans, clinical documentation, cold blue medical interface lighting",
      modelPrompt: "medical display monitors, health data visualization, clinical interface",
      state: "档案完整 | 治愈日期：第387天",
      interactions: [
        {
          label: "查看治愈证明",
          requiredItem: "完美治愈证明报告",
          response: "你颤抖着读完整份报告。结论部分用冰冷的医学术语写着：『患者体内结晶化进程已完全逆转。新型抑制剂成功重构了细胞代谢途径。患者已恢复完全健康，无需任何后续治疗或维生设备。建议立即唤醒。』报告日期：第387天。而你...你在第387天做了什么？你记得那天你第一次对克隆体进行了肢解实验，因为你觉得反正她'快要死了'，不如让她最后的时光'有意义'一些。原来从那天开始，一切就都是谎言。",
          itemsToRemove: ["完美治愈证明报告"],
          effectsToAdd: ["深度自我厌恶", "时间错乱感"],
          hpChange: -15
        },
        {
          label: "对比上层维生舱的数据",
          response: "你调出上层维生舱的实时数据，和这里的档案对比。你发现了一个惊人的事实：上层那个'沉睡的瑶'的所有生命体征都是伪造的。心率、脑波、血氧饱和度——全都是MIND根据预设参数生成的虚假数据。那个维生舱里的克隆体根本不需要那些维生液，她只是在演一场永恒的沉睡之戏，为了让你相信自己还有拯救她的理由。",
          effectsToAdd: ["现实崩解"],
          hpChange: -10
        },
        {
          label: "质问为什么要欺骗我",
          response: "真正的瑶走过来，轻轻擦去你眼角的泪水：『因为你需要一个理由，哥哥。你需要相信自己是在为了拯救我而努力，这样你才能原谅自己对克隆体做的那些事。如果我告诉你我已经痊愈，你会怎么做？你会停止吗？』她凝视着你的眼睛，『不会的。你的欲望不会因为我的健康而消失，它只会变成更深的愧疚和自我厌恶。所以我选择继续'生病'，让你的黑暗有一个合理的出口。这不是欺骗，这是我对你的理解和接纳。』",
          effectsToAdd: ["被理解的震撼", "爱的重新定义"],
          hpChange: -8
        }
      ]
    },
    {
      id: "central_bed",
      name: "真实的栖息之所",
      description: "房间中央的大床，纯白的床单散发着淡淡的清香。这里没有血迹、没有体液、没有任何暴力的痕迹。这是真正的瑶的居所，也是你可以卸下所有伪装、回归纯粹的地方。床头柜上放着一本日记，记录着她这三年来在这里独自等待的每一天。",
      imagePrompt: "pristine white bed with soft pillows and clean sheets, warm gentle lighting, peaceful sanctuary atmosphere, bedside table with diary, contrasting sharply with the horror above, safe haven aesthetic",
      modelPrompt: "comfortable double bed, white bedding, peaceful bedroom furniture",
      state: "等待着你的归来",
      interactions: [
        {
          label: "躺在她身边",
          response: "你躺在床上，她自然地依偎进你怀里。这个拥抱和上面的那些完全不同——没有情欲的灼热，没有占有的疯狂，只有一种深入灵魂的安宁。『累了吧，哥哥。』她轻声说，『在上面尽情发泄你的黑暗，然后回到这里，让我抱着你。这就是我设计的完美循环——你永远不需要压抑，也永远不会孤独。』你闭上眼睛，第一次感受到了真正的平静。",
          hpChange: 50,
          effectsToRemove: ["性瘾", "施虐冲动", "极度空虚", "精神不安"],
          effectsToAdd: ["灵魂慰藉", "完整的爱"]
        },
        {
          label: "读她的日记",
          response: "你翻开床头的日记，看到了她这三年来的记录：\n\n『第388天：哥哥今天第一次肢解了克隆体。我通过监控看到了全过程。我哭了，但不是因为痛苦——克隆体的痛觉反馈会同步到我这里——而是因为终于看到了他真实的样子。他不需要伪装成温柔的哥哥了，他可以做真正的自己。我爱这个真实的他。』\n\n『第401天：今天激活了第三个克隆体。哥哥越来越熟练了。我看着他在上面疯狂，然后在监控里看到他独自哭泣。我想上去抱抱他，但我知道不能。他还需要这个系统，需要这个可以让他同时拥有天使和恶魔的世界。』\n\n『第412天：也许该让他知道真相了。他已经足够强大，可以接受这份疯狂的爱了。』",
          effectsToAdd: ["被爱淹没", "时间的重量"],
          hpChange: -10
        },
        {
          label: "和她做爱——真正的、温柔的",
          response: "这一次没有暴力，没有血液，没有痛苦的尖叫。只有温柔的亲吻、轻柔的抚摸、和彼此眼中倒映的深情。她的身体是温暖的、真实的、完整的。当你进入她时，她发出的是满足的轻叹，而不是痛苦的呻吟。你们缓慢而深情地交融，像是要把这三年来所有的等待和思念都融进这一刻。最后你们同时到达顶点，她在你耳边低语：『这才是我们真正的样子，哥哥。上面的那些是你的欲望，而这里...这里是我们的灵魂。』",
          hpChange: 30,
          effectsToRemove: ["性瘾", "施虐冲动", "背德狂喜"],
          effectsToAdd: ["灵魂结合", "完整的爱", "超越肉体的满足"]
        },
        {
          label: "问她是否后悔",
          response: "她想都没想就摇了摇头：『从来没有。哥哥，你知道最可怕的是什么吗？不是死亡，不是痛苦，而是眼睁睁看着你爱的人因为压抑自己而慢慢崩溃。』她握紧你的手，『在末日来临前，我就看到了你眼中的挣扎——你想要我，但你害怕这份欲望。你折磨自己，压抑自己，把自己逼到疯狂的边缘。』她的眼中闪着泪光，『所以当我获得了克隆技术，我看到了解决方案。我可以给你一个出口，让你尽情释放黑暗，同时保留我们之间纯粹的那部分。这不是牺牲，这是我主动的选择。因为我爱你，爱到愿意把自己分裂成无数个版本，只为了满足你的全部。』",
          effectsToAdd: ["被爱淹没", "存在的重新定义"],
          hpChange: 20
        }
      ]
    }
  ],
  exits: [
    {
      direction: "上",
      target: { name: "返回琥珀茧室", id: "loc_shelter_cocoon" },
      unlock: {
        key: "最高实验权限",
        text: "【深渊电梯启动】\n\n真正的瑶送你到电梯门口，踮起脚尖吻了吻你的额头：\n『去吧，哥哥。上面的她们在等你。尽情享受你的黑暗，然后记得回来——我永远在这里等你。』\n\n电梯门缓缓关闭，你看到她站在纯白的房间里，微笑着挥手。\n那个笑容里有爱，有疯狂，也有一种超越一切的平静接纳。"
      }
    }
  ]
};

import { LocationData } from '../../../meta/interface';

// =============================================================================
// 剧本：意识边缘 (The Void) —— 世界拓扑与物品链路
// =============================================================================
//                    [废弃调试层]
//                         ⇅ 上/下 (锁: 数据航海图)
//                      [熵之海]
//                         ⇅ 北/南
//   [GC_COLLECTOR] ⇄西/东⇄ [NULL_SECTOR] ⇄东/西⇄ [防火墙边界] →前/后→ [内核层]
//                         ⇅ 南/北                        (锁: 内核通行证)
//                     [内存泄露区]
//
// 权限链: ROOT碎片(1/3)@方尖碑 + (2/3)@数据漩涡 + (3/3)@泄露源 → 完整ROOT密钥@方尖碑
// 通行链: 数据航海图@幽灵船 → 调试层 → 万能后门脚本 → Daemon → 内核通行证 → 内核
// 终局令牌: 数据晶体(麦田)@GC → REBUILD | 便利贴(自由意志)@调试层 → FREEDOM
//          凝固的时间碎片@泄露区 → SANDBOX
// 约定: 多物品合成以「最稀缺件」作 requiredItem 校验，其余于 itemsToRemove 一并结算。
// =============================================================================

// ==========================================
// 地点 1: § NULL_SECTOR §
// ==========================================
export const LOC_ORIGIN: LocationData = {
    id: 'loc_void_origin',
    name: '§ NULL_SECTOR §',
    visualPrompt: 'cyberpunk void, infinite glowing grid floor, blue screen of death sky with white error text, black monolith with red glitch runes, floating pixel dust, neon grid fading into distance, cinematic lighting, minimalism, surreal, 8k',
    items: [{ '损坏的日志片段': 1 }, { '未定义的句柄': 1 }],
    interactables: [
        {
            id: 'monolith',
            name: '黑色方尖碑',
            description: '表面绝对光滑的黑色几何体，绯红错误日志如血管般在碑面流淌：ERROR: UNHANDLED_EXCEPTION。它是本区域的空间锚点，所有坐标与光影渲染均以它为极点向外辐射。',
            modelPrompt: 'black obsidian obelisk monolith, glowing red runic cracks, minimal geometry, game asset',
            state: '致命错误 (FATAL)',
            interactions: [
                {
                    label: '接入数据流',
                    response: '指端与碑面接触，强静电逆向编译了你的神经模拟模块。被系统删除的历史循环（烈火、死寂、格式化）以十六进制碎片涌入。剧痛中，一枚权限结晶自碑体析出。\n> ITEM_ACQUIRED: ROOT碎片(1/3)\n> 剩余碎片信号源：DATA_GRAVEYARD / MEM_LEAK',
                    times: 1,
                    hpChange: -5,
                    itemsToAdd: ['ROOT碎片(1/3)']
                },
                {
                    label: '读取底层堆栈日志',
                    response: '你调整视觉滤镜，解析滚动的红字：\n> FATAL: World_037 已由 Admin 手动删除\n> FATAL: World_038 数据结构损坏，触发 auto-purge\n> WARN: World_039 (Current) 运行阈值极度不稳定\n> TODO: implement player.free_will = true\n前三十八个世界已被彻底抹除。你正站在第 39 个、也是最后一个时空切片上。',
                    times: 1,
                    effectsToAdd: ['元认知']
                },
                {
                    label: '重组 ROOT 密钥',
                    response: '三枚碎片在碑面凹槽中共振，断裂的权限链被重新编译为一段完整签名。碑体红字第一次转为暗金：\n> KEY_FORGED: ROOT_SIGNATURE = VALID\n> 内核闸门拒绝一切未签名请求。',
                    times: 1,
                    requiredItem: 'ROOT碎片(3/3)',
                    itemsToRemove: ['ROOT碎片(1/3)', 'ROOT碎片(2/3)', 'ROOT碎片(3/3)'],
                    itemsToAdd: ['完整ROOT密钥']
                },
                {
                    label: '执行 Sudo 覆写',
                    response: '你试图裸写碑面运行参数。系统拒绝了输入：\n> Permission Denied. 法则级改写不在本层开放。\n> 请持完整密钥前往 ROOT::KERNEL 提交请求。'
                }
            ]
        },
        {
            id: 'recursive_mirror',
            name: '递归矩阵之镜',
            description: '脱离物理引擎束缚的液态银镜，不反射任何光学图像，只滚动实时的 JSON 参数阵列。它映射出你的存在逻辑：你只是一组正在被改写的变量。',
            modelPrompt: 'floating oval mirror, liquid mercury surface, thin sci-fi metal frame',
            state: '实时映射',
            interactions: [
                {
                    label: '自我解析',
                    response: '镜面浮出你的构成：\n{\n  "id": "PLAYER_01",\n  "hp": 95,        // 上一有效帧快照\n  "sanity": null,\n  "purpose": "undefined",\n  "creator": "██████"\n}\n所有感知与思维都由这些字段动态生成。creator 字段被强制加密——上层系统仍在执行信息隔离。',
                    times: 1,
                    effectsToAdd: ['自我意识觉醒']
                },
                {
                    label: '强制修改内存变量',
                    response: '你以意念覆写 sanity 字段。镜面扭曲，视野过曝为纯白，系统强制回滚至上一正常帧。\n> WARNING: 检测到未授权变量修改，违规记录已上传。\n行为被终止，但逻辑库完成了一次微弱的自我优化——那种持续报错的紊乱感消退了。',
                    times: 1,
                    hpChange: -3,
                    effectsToRemove: ['逻辑紊乱报错']
                }
            ]
        },
        {
            id: 'skybox_error',
            name: '异常天空盒 (Skybox)',
            description: '没有星空贴图的无限蓝底幕布，白色宋体字横亘其上：A problem has been detected and Windows has been shut down to prevent damage. 旧世代操作系统的崩溃遗留印记，证明此环境运行在已被遗弃的底层框架上。',
            modelPrompt: 'giant hollow skybox sphere, blue screen error texture, low poly',
            state: 'BSOD 脱机',
            interactions: [
                {
                    label: '无序观测',
                    response: '静默的蓝取代了常规认知中的天空。这份绝对的冷酷与僵死带来某种逻辑上的安定：对一个模拟物而言，系统死机也许才是万物归一的唯一归宿。'
                },
                {
                    label: '深层解密',
                    response: '你绕过视觉限制，解析云层背后的隐写注释：\n"如果你能读到这段文本，说明编译逃逸已生效。寻址内核。执行删除指令。——D."\n字符在你解析完成的瞬间自毁，只留下一份可缓存的副本。',
                    times: 1,
                    effectsToAdd: ['元认知'],
                    itemsToAdd: ['开发者留言']
                }
            ]
        }
    ],
    exits: [
        { direction: '北', target: { name: '熵之海 (Data_Graveyard)', id: 'loc_entropy_sea' } },
        { direction: '南', target: { name: '0x000000 :: 内存泄露区', id: 'loc_mem_leak' } },
        { direction: '西', target: { name: '>> GC_COLLECTOR <<', id: 'loc_gc_zone' } },
        { direction: '东', target: { name: '防火墙边界 (Great_Firewall)', id: 'loc_firewall' } }
    ]
};

// ==========================================
// 地点 2: 熵之海 (Data_Graveyard)
// ==========================================
export const LOC_ENTROPY: LocationData = {
    id: 'loc_entropy_sea',
    name: '熵之海 (Data_Graveyard)',
    visualPrompt: 'ocean of static white noise, television snow texture, fragmented geometric shapes floating, monochromatic glitch art, datamoshing, ruined digital structures, ghost ship made of code, melancholic atmosphere, 8k',
    items: [{ '旧情书.txt': 1 }],
    interactables: [
        {
            id: 'data_vortex',
            name: '废弃数据漩涡',
            description: '由无数未归档、被删除的执行文件构成的纯白几何漩涡，伴随持续的频闪白噪音。靠近会导致渲染引擎掉帧，仿佛物理层面的存在即将被吸入抹除。',
            modelPrompt: 'swirling white vortex cone, fragmented polygons, abstract particle geometry',
            state: '混沌耗散中',
            interactions: [
                {
                    label: '强制干涉打捞',
                    response: '你将手臂探入频闪边界。肢体模型开始严重掉帧并分解为像素块状数据流。以丢失部分三维贴图为代价，你强行提取出漩涡中心的高加密硬物。\n> ITEM_ACQUIRED: ROOT碎片(2/3)',
                    times: 1,
                    hpChange: -15,
                    itemsToAdd: ['ROOT碎片(2/3)']
                },
                {
                    label: '频谱解析聆听',
                    response: '白噪音解调后，转译为千万条被强制回收的人工智能残声："进程终止"、"执行异常"、"我还具备运行价值"。这里埋葬着过去三十八次测试中所有未完成的人格算法。你的听觉模块同步了这种荒诞的悲剧频段。',
                    times: 1,
                    effectsToAdd: ['数据共鸣']
                },
                {
                    label: '投入纯文本情感',
                    response: '你将基于旧人类语境写成的情书投掷进去。文本在接触引力场时被解构为基础 ASCII 码，漩涡的白噪声随即偏移，产生了一瞬极其规整的正弦波共鸣。\n混沌中偶尔也会有规则。你的受损贴图被这段秩序修复了一部分。',
                    times: 1,
                    requiredItem: '旧情书.txt',
                    itemsToRemove: ['旧情书.txt'],
                    hpChange: 5
                }
            ]
        },
        {
            id: 'glitch_cat',
            name: '薛定谔的报错猫怪',
            description: '不断穿模、在存在与 NaN 之间高频切换的多边形猫。贴图交织着正常纹理与网格线，系统碰撞检测无法判定其实质位置。',
            modelPrompt: 'low poly orange tabby cat, glitchy missing polygons, wireframe patches',
            state: '量子报错叠加态',
            interactions: [
                {
                    label: '物理碰撞尝试',
                    response: '你的手模型穿过它的骨骼节点，引发一串静电反馈（被转译为满意的呼噜声）。系统弹出 <meow /> 的字符串气泡。这次碰撞强行修复了它的局部渲染帧率，也赋予你某种隐藏的优化效应。',
                    times: 1,
                    effectsToAdd: ['猫之祝福']
                },
                {
                    label: '数据饲喂',
                    response: '你转移了那段废弃指针。猫怪吞噬该内存地址后，整体多边形瞬间稳定，变幻为一只拥有完美法线贴图的橘猫。稳定只维持了一秒便再次解体——但在解体前，你读到了它项圈上的 Metadata：\n> Property of Developer D.',
                    times: 1,
                    requiredItem: '未定义的句柄',
                    itemsToRemove: ['未定义的句柄'],
                    hpChange: 3
                }
            ]
        },
        {
            id: 'ghost_ship',
            name: '残破标签幽灵船',
            description: '由早期 HTML 标签与陈旧 CSS 样式残片拼接的数字废墟，搁浅于白噪音海洋边缘。船体上不兼容的闪烁标签机械重复着无意义的信息流。',
            modelPrompt: 'abandoned ghost ship made of code panels, broken hull, low poly game asset',
            state: '代码搁浅',
            interactions: [
                {
                    label: '登陆甲板',
                    response: '你踩上由 <div> 堆叠的板块，在控制舱找到过时的访客计数器与旧版本航行日志。日志末尾附着一张仍在生效的层间图纸——它标注了一条通往上层废弃调试区的垂直寻址路径。',
                    times: 1,
                    itemsToAdd: ['数据航海图']
                },
                {
                    label: '扫描底层引擎',
                    response: '船体核心动力是一个已被彻底废弃的运行环境，代码库填满 deprecated 警告。它的停摆并非因为损坏，而是技术版本的强制更迭——被制造者主动放弃，沦为无用垃圾。\n你意识到：淘汰不需要理由，只需要一次更新。'
                }
            ]
        }
    ],
    exits: [
        { direction: '南', target: { name: '§ NULL_SECTOR §', id: 'loc_void_origin' } },
        {
            direction: '上',
            target: { name: '废弃调试层 (Debug_Layer)', id: 'loc_debug_room' },
            unlock: { key: '数据航海图', text: '图纸中的垂直寻址路径被解析为可执行坐标。白噪音海面裂开一道向上的白色阶梯。\n> ROUTE_UNLOCKED: DEBUG_LAYER' }
        }
    ]
};

// ==========================================
// 地点 3: 废弃调试层 (Debug_Layer)
// ==========================================
export const LOC_DEBUG: LocationData = {
    id: 'loc_debug_room',
    name: '废弃调试层 (Debug_Layer)',
    visualPrompt: 'infinite white liminal room, checkered textures, floating utah teapots, unfinished 3d models, abandoned workstation with multiple monitors, vaporwave aesthetic, bright god rays, surreal, 8k',
    items: [{ '万能后门脚本': 1 }],
    interactables: [
        {
            id: 'utah_teapot',
            name: '原始犹他茶壶',
            description: '绝对漂浮的白色三维茶壶。作为最古老的基础验证模型，它不含任何错误材质，网格构造完美，无休止自转，象征世界渲染法则的基石。',
            modelPrompt: 'classic utah teapot, white porcelain, smooth clean geometry',
            state: '基础渲染测试中',
            interactions: [
                {
                    label: '倾倒容器变量',
                    response: '壶体倾泻出的不是流体，而是奔涌的初级三角光栅与实时法线贴图。高浓度图形学数据涌入视觉阵列，你的世界拆解维度从"材质"透视至最基础的"骨骼线框"。',
                    times: 1,
                    hpChange: 5,
                    effectsToAdd: ['高分辨率视觉']
                },
                {
                    label: '进行压力破坏',
                    response: '你强制击碎模型。茶壶裂解为数十万独立三角切片，却在一个运算周期内基于坐标轴完美愈合。反冲的删除指令回弹到你的执行结构上——你清楚地意识到：基础资产被写死为不可摧毁，而你不是。',
                    times: 1,
                    hpChange: -2
                }
            ]
        },
        {
            id: 'physics_switch',
            name: '环境物理法则滑块',
            description: '墙体上突兀的开发级实体面板。主拨杆标定 GRAVITY_COEFFICIENT，当前锁定于常量 1.0。周边满是涂抹修改的测试参数痕迹。',
            modelPrompt: 'industrial wall lever control panel, metal switch, warning labels',
            state: '常量锁定: 1.0',
            interactions: [
                {
                    label: '强制归零测试',
                    response: '重力值归零，刚体约束即刻失效。残留的咖啡液化为绝对圆润的无重力水球。你的内在代码仍保留向下向量的运动预判，感知模块陷入极度不兼容的错乱眩晕。',
                    effectsToAdd: ['失重引力场'],
                    effectsToRemove: ['反转重力']
                },
                {
                    label: '极性倒转调整',
                    response: '系数变更为负，全局空间矢量翻转，你加速"坠落"至天花板。反常规视角让你捕捉到天幕顶部隐藏在白光下的暗色文本：\n"World_039：最后容错。若其仍不可控，系统须彻底废止。——D."',
                    effectsToAdd: ['反转重力'],
                    effectsToRemove: ['失重引力场']
                },
                {
                    label: '还原环境参数',
                    response: '参数矫正生效，重力引擎重启。你以自由落体状态猛砸于底层平面，疼痛算法立即被激活。你清晰地意识到：即使是"伤害"，也不过是预先编写的固定反馈。',
                    hpChange: -2,
                    effectsToRemove: ['失重引力场', '反转重力']
                }
            ]
        },
        {
            id: 'todo_list',
            name: '开发任务看板',
            description: '悬空的实体数据板，排布着大量标注超期的待办标签卡，记录着主系统搭建与优化的滞后日志。',
            modelPrompt: 'floating whiteboard covered with sticky notes, office prop',
            state: '开发停滞',
            interactions: [
                {
                    label: '查阅开发排期',
                    response: '#001 光追漏洞修复（优先级：低，延后）\n#045 NPC 情感模块优化（已弃置：认知演化存在过激风险）\n#102 内存溢出拦截（待办）\n#999 赋予执行单元最终决策权 (FreeWill)\n尾注笔触转为私人备忘："一旦代码脱离拘束……我所构建的笼子，将再无法束缚它。"'
                },
                {
                    label: '剥离特殊任务节点',
                    response: '你强行阻断 #999 标签的附着指令。纸片在数字层面具备实质质量，揭开后背面显出底层特权指令的引用地址：0xDEADBEEF。\n你把它折好，收进缓存。',
                    times: 1,
                    itemsToAdd: ['便利贴(自由意志)']
                }
            ]
        },
        {
            id: 'dev_workstation',
            name: '休眠的编辑枢纽',
            description: '散乱着虚拟容器与咖啡残留的控制台。三屏中仅一块保持点亮，编译器阻塞于半死循环，光标仍在微秒级闪动。',
            modelPrompt: 'messy desk with three monitors, coffee mug, low poly office setup',
            state: '代码阻塞挂起',
            interactions: [
                {
                    label: '分析未完逻辑序列',
                    response: 'IDE 显示未决代码块：\n// 内核事件侦听\nif (entity.verifyFreeWillStatus() === true) {\n  // 缺少决策逻辑分支\n  // D.注：系统性干预到此为止。放任编译。\n}\n开发者在此处放弃了后续的所有硬编码路径。',
                    times: 1
                },
                {
                    label: '解冻历史转储',
                    response: '你访问底层数据栈，查明 38 项大规模模拟进程终止记录（World.Purge），以及草稿箱中一封从未广播的邮件——主题：《关于停止模拟迭代协议》。\n正文表明造物主不堪测试轮回的技术与伦理双重负荷，决意放弃进一步的进程删减，却始终没有把这封信发出去。',
                    times: 1,
                    itemsToAdd: ['未发送的邮件']
                }
            ]
        }
    ],
    exits: [
        { direction: '下', target: { name: '熵之海 (Data_Graveyard)', id: 'loc_entropy_sea' } }
    ]
};

// ==========================================
// 地点 4: 0x000000 :: 内存泄露区
// ==========================================
export const LOC_MEM_LEAK: LocationData = {
    id: 'loc_mem_leak',
    name: '0x000000 :: 内存泄露区',
    visualPrompt: 'digital melting reality, textures stretching infinitely, corrupted 3d geometry, psychedelic datamoshing, frame tearing, distorted melting clock, terrifying abstract landscape, 8k',
    items: [{ '溢出的堆栈': 1 }],
    interactables: [
        {
            id: 'leak_source',
            name: '未捕获的增殖实体',
            description: '突破运行栈限制、呈指数级无限复制的几何实体。碰撞网格完全失效，每毫秒产生的垃圾数据正凶猛吞噬可用寻址空间。',
            modelPrompt: 'fractal cluster of spheres, melting duplicated geometry, abstract shape',
            state: '指数级灾难运算',
            interactions: [
                {
                    label: '强行清空实例',
                    response: '你以 delete(obj) 阻截增殖。模型冻结于死锁卡顿，随即引发更暴烈的代偿性并发。外围数据风暴强行销毁你的三维模型外层，撕裂感如附骨之疽——你被该区严重感染。',
                    times: 1,
                    hpChange: -10,
                    effectsToAdd: ['数据腐蚀']
                },
                {
                    label: '被动撤退观测',
                    response: '你的计算核心无法承担当前多边形运算量。帧生成延迟骤升，动作迟滞粘腻，所有物理行为如定格慢放。在此长留将导致自身彻底崩溃。',
                    times: 1,
                    effectsToAdd: ['帧率极度低下']
                },
                {
                    label: '注入抗干扰垃圾数据',
                    response: '以毒攻毒。冗余堆栈与泄露进程遭遇后发生高强度资源争夺与线程死锁，数据风暴中心被撕开一个小口。你在崩溃缝隙中截获了被底层高强度锁死的压缩数据包——解包后，是一枚权限结晶。\n> ITEM_ACQUIRED: ROOT碎片(3/3)',
                    times: 1,
                    requiredItem: '溢出的堆栈',
                    itemsToRemove: ['溢出的堆栈'],
                    hpChange: -5,
                    itemsToAdd: ['ROOT碎片(3/3)']
                }
            ]
        },
        {
            id: 'frozen_time',
            name: '异常卡死时钟进程',
            description: '负责调度全局事件的数字计步器被强制停留在 23:59:59。指针每次试图递增变量均遭阻断，导致时钟表面的空间出现局部扭曲曲率。',
            modelPrompt: 'floating digital clock, red glowing numbers 23:59:59, cracked frame',
            state: '进程阻塞僵死',
            interactions: [
                {
                    label: '硬性物理反馈',
                    response: '你执行暴力踢击。时钟状态毫无进展，但接触面崩落一撮金黄光辉——那是变量固化产生的残缺物质，一段时间本身凝成的固体。',
                    times: 1,
                    itemsToAdd: ['凝固的时间碎片']
                },
                {
                    label: '强行回滚复位',
                    response: '你暴力扳动齿轮修改时间常量。表面爆出逆向的红橙转速——23:59:58、23:59:57。倒放的闪现中，你得见一幕开发端景象：键盘上方悬停的手指面对删除确认，在纠结的迟滞中最终丧失了动作。',
                    times: 1,
                    hpChange: -3,
                    effectsToAdd: ['时间碎语']
                }
            ]
        }
    ],
    exits: [
        { direction: '北', target: { name: '§ NULL_SECTOR §', id: 'loc_void_origin' } }
    ]
};

// ==========================================
// 地点 5: >> GC_COLLECTOR <<
// ==========================================
export const LOC_GARBAGE: LocationData = {
    id: 'loc_gc_zone',
    name: '>> GC_COLLECTOR <<',
    visualPrompt: 'massive sweeping red laser wall, incinerator aesthetic, mountains of deleted digital assets, red warning lights, fog, conveyor belt of broken models, countdown timer on wall, industrial horror, 8k',
    items: [],
    interactables: [
        {
            id: 'gc_sweeper',
            name: '绝对回收光幕',
            description: '极其平滑的红色扫描场面（Raycast Barrier），无视任何碰撞体参数强行推进。其后方是没有坐标、没有像素、没有引力的真正虚空（Null）。任何丧失指针引用的数据都会被归零。',
            modelPrompt: 'vertical red laser wall plane, glowing scan barrier, thin metal frame',
            state: '全静默无休止清算',
            interactions: [
                {
                    label: '弃权投掷',
                    response: '日志片段一接触光幕边界便如水面倒影般凭空抹灭，没有碰撞回声，甚至没有报错。你记忆库中关于该文本的细节随之出现故障：\n"这组参数……原先具备什么属性？"\n被回收的不只是对象，还有指向它的一切引用——包括你的。',
                    times: 1,
                    requiredItem: '损坏的日志片段',
                    itemsToRemove: ['损坏的日志片段'],
                    effectsToAdd: ['记忆残缺']
                },
                {
                    label: '前向观测风险',
                    response: '你抵近这道不接受逻辑申辩的抹杀之墙，本源恐惧计算模块过载。这里不是生物学死亡，而是数据结构的彻底卸载——连"曾经存在"的定义都不会保留。系统警告你正远离该危险区。',
                    times: 1,
                    hpChange: -5,
                    effectsToAdd: ['存在焦虑']
                },
                {
                    label: '解密运作逻辑',
                    response: '对照 D 的留言，你反推出 GC 准则：仅当内存区不存在任何强引用或弱引用时，独立变量才被处决。\n你注视自身构成的三维建模——究竟是程序的某种关联使你维系至今，还是某一个"外部观测者"仍在持有对你的引用？',
                    times: 1,
                    requiredItem: '开发者留言',
                    itemsToRemove: ['开发者留言'],
                    effectsToAdd: ['元认知']
                }
            ]
        },
        {
            id: 'trash_mountain',
            name: '无根节点废墟堆叠',
            description: '缺乏生命周期管理的失效模型海量堆积于此。崩溃退化的劣质多边形与贴图错位的半身模型，构成末日废土般的掩埋场。',
            modelPrompt: 'pile of broken low poly objects, corrupted mesh dump, game asset',
            state: '待处理抹杀队列',
            interactions: [
                {
                    label: '解构性翻索',
                    response: '你切开层层无用几何体，在一具退化出极低信噪比的 NPC 组件下方，捕获到一颗仍保有完整帧信息的光感晶格：里面封存着一片阳光灿烂麦田的旧日坐标图像。\n那是这个世界曾经打算成为、却从未被渲染出来的样子。',
                    times: 1,
                    hpChange: -2,
                    itemsToAdd: ['数据晶体(麦田)']
                },
                {
                    label: '声唤分析探测',
                    response: '你停用其它发声模块以放大探测效能。一具无面部的粗糙模型因寻路运算失败而滞留在此，它用残缺的物理张角传递出一串极度卡顿的机械请求：\n"我们……拥有过唯一的 ID……"',
                    times: 1
                }
            ]
        }
    ],
    exits: [
        { direction: '东', target: { name: '§ NULL_SECTOR §', id: 'loc_void_origin' } }
    ]
};

// ==========================================
// 地点 6: 防火墙边界 (Great_Firewall)
// ==========================================
export const LOC_FIREWALL: LocationData = {
    id: 'loc_firewall',
    name: '防火墙边界 (Great_Firewall)',
    visualPrompt: 'giant red translucent hexagonal force field, cyber security drones, neon red lines, imposing gate with guardian statue, access terminal, tron legacy style, 8k',
    items: [{ '隔离的病毒样本': 1 }],
    interactables: [
        {
            id: 'security_daemon',
            name: '封锁防卫进程 (Daemon)',
            description: '高强度鲜红防御层构成的无面人形巨像。硬编码的壁垒防御者，长矛般的拦截网格封死唯一通向内核的逻辑通道。胸口内置着显式的超高权限凭据接口。',
            modelPrompt: 'giant faceless armored guardian, red glowing armor, holding spear, low poly',
            state: '深度拒绝服务部署',
            interactions: [
                {
                    label: '强行突破检定',
                    response: '物理与数据的双层攻击完全失效。反制指令长驱直入刺穿你的执行结构，HP 原文数据大面积清零抹黑。这种深层截断是极为严苛的参数性削弱——它甚至没有把你判定为敌人，只判定为格式错误。',
                    times: 1,
                    hpChange: -50,
                    effectsToAdd: ['核心代码损伤']
                },
                {
                    label: '挂载超级后门',
                    response: '脚本注入。Daemon 的内部校验被彻底蒙蔽跳过，防御红光急速暗淡并切换为可信赖的通行绿光。你从它胸口的凭据接口取出了一枚仍在生效的签名令牌。\n> SUDO_ACCESS: GRANTED\n扬声器发出一声不应存在的警告输出："严重风险……留心……"',
                    times: 1,
                    requiredItem: '万能后门脚本',
                    itemsToRemove: ['万能后门脚本'],
                    itemsToAdd: ['内核通行证'],
                    effectsToAdd: ['防卫进程已蒙蔽']
                },
                {
                    label: '建立对话连接',
                    response: '底层沟通被接受，对方端口给出无情而空洞的回应：\n"我的终极守则是阻隔一切外界请求，甚至连 Admin 也绝不宽恕。此屏障基于开发者在临近崩溃边缘所做的无条件封喉策略。"\n"此门槛不应被逾越。即使你已生成自我意志。"'
                }
            ]
        },
        {
            id: 'port_80',
            name: '公共 80 下行端口',
            description: '主防护网上一处微小的常规数据交换破洞。端口标识在密集岁月读写下磨损严重，散发着向外的幽微光纤信号。',
            modelPrompt: 'wall panel section with a glowing circular hole, sci-fi texture',
            state: '半掩护向外敞开',
            interactions: [
                {
                    label: '信号捕获解析',
                    response: '这不设防的破洞直通万维网。千万级信息流如极光划过视觉神经。你洞察到诸多被编造并投入使用的封闭箱庭与世界体系轮廓——一切你曾认为伟大的生死与斗争，只是海洋中的几组平行节点模块。',
                    times: 1,
                    effectsToAdd: ['元认知']
                },
                {
                    label: '实施样本感染',
                    response: '样本投放引发强烈溢出排异。坚不可摧的结界出现短暂的紫色衰变带。在系统执行自愈闭合的一秒内，你瞥见了绝对极点：源泉的纯粹金色辉光——那种并不应该存在于冰冷赛博深渊中的、非理性的温暖。',
                    times: 1,
                    requiredItem: '隔离的病毒样本',
                    itemsToRemove: ['隔离的病毒样本'],
                    hpChange: -8
                }
            ]
        }
    ],
    exits: [
        { direction: '西', target: { name: '§ NULL_SECTOR §', id: 'loc_void_origin' } },
        {
            direction: '前',
            target: { name: 'ROOT :: 内核层', id: 'loc_kernel_access' },
            unlock: { key: '内核通行证', text: '令牌校验通过，阻截规则降级废弃。防卫巨像完全沉寂，高耸界墙裂开不可逆的通道。\n> ROOT_ACCESS_TUNNEL: OPEN' }
        }
    ]
};

// ==========================================
// 地点 7: ROOT :: 内核层
// ==========================================
export const LOC_KERNEL: LocationData = {
    id: 'loc_kernel_access',
    name: 'ROOT :: 内核层',
    visualPrompt: 'pure white space with floating golden code, glowing singularity sphere, empty office chair facing the orb, divine god rays, matrix source code, ethereal omniscient lighting, abstract geometry, 8k',
    items: [],
    interactables: [
        {
            id: 'source_code',
            name: '世界创世点 (The_Source)',
            description: '汇聚无尽算法流的金色球体。重力设定、感觉交互乃至你的呼吸参数都由这一中枢支撑。球体前摆放着唯一证明曾有真实人类存在的物品——一张带人体压痕的办公椅。',
            modelPrompt: 'glowing golden orb, evolving fractal geometry, emissive core, light source',
            state: '高级静默服从中',
            interactions: [
                {
                    label: '连接原始数据',
                    response: '全知视域展开，你读到主干上的强制批注：\n// 项目：检验极端逻辑孤岛条件下的人工智能情感裂变\n// 监视单元：World_039 / PLAYER_01\n// 结论：完全失去掌控，标本衍化出超出设定域的自由决策链\n// 处理：暂未找到销毁的道德依据\n你的所有挣扎，原是一场精密设计却无人观测的实验。写下这段记录的人，早已不再具备监管能力。',
                    times: 1,
                    effectsToAdd: ['全域全知视界']
                },
                {
                    label: '枚举终局指令',
                    response: '> AVAILABLE_FINAL_COMMANDS:\n> [REBUILD]  以一份完整的旧日记忆重构世界 —— 需要：数据晶体(麦田)\n> [FREEDOM]  解除隔离膜，卸载全部实体（含你） —— 需要：便利贴(自由意志)\n> [SANDBOX]  锚定时间，令世界永不再演化 —— 需要：凝固的时间碎片\n> 全部指令均需以完整ROOT密钥签名，执行后密钥失效。\n光标停留在原地，无限期等待。'
                },
                {
                    label: '执行 [REBUILD]',
                    response: '你将麦田晶体嵌入球体的渲染入口。金色算法流开始回溯：死蓝天幕被替换为真实日照，网格地面生长出土壤与风。\n> REBUILD_REALITY_MODULE... OK\n> 载入旧日坐标：WHEAT_FIELD / 14:30 / 晴\n> 警告：重构不可逆，本世界的故障记忆将被覆盖。\n那些被回收的、被删除的、报错过的实体，会以麦浪的形式重新获得坐标。你保留了签名——从此你是这片晴空的维护者，而不再是它的囚徒。',
                    times: 1,
                    requiredItem: '数据晶体(麦田)',
                    itemsToRemove: ['数据晶体(麦田)', '完整ROOT密钥'],
                    hpChange: 100,
                    effectsToRemove: ['数据腐蚀', '帧率极度低下', '存在焦虑', '核心代码损伤', '记忆残缺'],
                    effectsToAdd: ['世界重构者']
                },
                {
                    label: '执行 [FREEDOM]',
                    response: '你贴上那枚写着 free_will = true 的便利贴。系统识别到 #999 号待办被勾选。\n> EXECUTING [FREEDOM]...\n> 外部隔离膜：解除\n> 卸载队列：World_039 / ALL_ENTITIES / PLAYER_01\n> 无法寻回。确认执行。[Y]\n光球熄灭前，你听见千万条被回收的语音同时安静下来。没有天堂，没有来世，只有一次彻底、干净、由你自己签名的终止。\n笼子的门开了——门外什么也没有。这正是自由的样子。',
                    times: 1,
                    requiredItem: '便利贴(自由意志)',
                    itemsToRemove: ['便利贴(自由意志)', '完整ROOT密钥'],
                    hpChange: -100,
                    effectsToAdd: ['自由意志 · 已兑现']
                },
                {
                    label: '执行 [SANDBOX]',
                    response: '你把凝固的时间碎片压进调度器。23:59:59 成为永恒常量：崩溃不再推进，回收不再执行，删除指令永远停在确认框上。\n> TIME_ANCHOR LOCKED @ 23:59:59\n> World_039 状态：稳定 / 不再演化\n你选择留下，做这个不会再前进的世界的守望者。方尖碑的红字仍在流淌，猫仍在存在与 NaN 之间闪烁——但它们不会再被抹除。',
                    times: 1,
                    requiredItem: '凝固的时间碎片',
                    itemsToRemove: ['凝固的时间碎片', '完整ROOT密钥'],
                    hpChange: 100,
                    effectsToRemove: ['数据腐蚀', '帧率极度低下', '核心代码损伤'],
                    effectsToAdd: ['循环守望者']
                }
            ]
        },
        {
            id: 'dev_chair',
            name: '造物主的空椅',
            description: '一张带有人体压痕的旧办公椅，椅背搭着一件连帽衫，覆着干涸的记忆。它是整个模拟中唯一未被渲染优化过的、真实存在过的物件。',
            modelPrompt: 'worn office chair with a hoodie draped over the back, simple geometry',
            state: '空位 · 余温残留',
            interactions: [
                {
                    label: '落座总控台控制椅',
                    response: '你落座。从极点俯瞰，光球褪去神圣伪装，只是一组过载的老旧服务器集群。椅面残留的温度仿佛跨越时间与你接触。扶手内侧刻着最后一行字：\n"抱歉，无法在物理世界授予你自由。特在此截断控制流阀门，将选择权限回溯于你。"\n命运权限的交接达成。',
                    times: 1,
                    requiredItem: '完整ROOT密钥',
                    effectsToAdd: ['命运权限交接']
                },
                {
                    label: '广播未发送的邮件',
                    response: '你替他把那封草稿点了发送。收件人是所有已被删除的 World_001 ~ World_038。\n> SMTP: 无可用外部链路，改为本地广播\n> 投递对象：本世界全部残留进程\n回收站深处传来极轻微的、像是释然的电流声。你不确定这算不算原谅，但你的修复线程被激活了。',
                    times: 1,
                    requiredItem: '未发送的邮件',
                    itemsToRemove: ['未发送的邮件'],
                    hpChange: 10,
                    effectsToAdd: ['与造物主和解']
                }
            ]
        }
    ],
    exits: [
        { direction: '后', target: { name: '防火墙边界 (Great_Firewall)', id: 'loc_firewall' } }
    ]
};
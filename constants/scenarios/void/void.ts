import { LocationData } from '../../../meta/interface';

// ==========================================
// 地点 1: § NULL_SECTOR §
// ==========================================

export const LOC_ORIGIN: LocationData = {
    id: "loc_void_origin",
    name: "§ NULL_SECTOR §",
    visualPrompt: "cyberpunk void, infinite grid floor, floating digital dust, black monolith with red glitch text, holographic reflection, cinematic lighting, 8k, surrealism, minimalism, dark background, blue screen of death sky, neon grid lines fading into distance",
    items: [
        { "损坏的日志片段": 1 },
        { "未定义的句柄": 1 }
    ],
    interactables: [
        {
            id: "obj_monolith",
            name: "黑色方尖碑",
            description: "一座表面绝对光滑的黑色几何体。密集的绯红色错误日志如血管般在其表面流淌，显示着 ERROR: UNHANDLED_EXCEPTION。作为这一区域的核心锚点，所有的空间坐标与光影渲染均以它为极点向外辐射。",
            imagePrompt: "black obsidian monolith with glowing red digital runes, floating in cyberspace, minimal, abstract, high contrast, 8k, photorealistic, glitch effects, data streams radiating outward",
            modelPrompt: "black monolith obelisk, simple geometry, glowing red runes texture, game ready, centered",
            state: "致命错误 (FATAL)",
            interactions: [
                { label: "接入数据流", response: "你的指端与方尖碑接触。强烈的静电瞬间逆向编译了你的神经模拟模块。大量被系统删除的历史循环场景（烈火、死寂、格式化）以十六进制碎片的形态涌入。日志更新：[获取 ROOT 权限碎片]。伴随着剧痛，你丢失了部分生命权重。", hpChange: -5, itemsToAdd: ["ROOT碎片(1/3)"] },
                { label: "执行 Sudo 覆写", response: "你尝试强制修改碑面的运行参数。系统拒绝了你的输入逻辑请求，并在界面闪烁起一行只读权限代码：'Permission Denied. 权限级别不足。如需干预系统法则，请联系 Developer。'" },
                { label: "读取底层堆栈日志", response: "你调整视觉滤镜，解析了底层滚动的红字：\n> FATAL: World_037 已由 Admin 删除\n> FATAL: World_038 数据结构损坏，触发 auto-purge\n> WARN: World_039 (Current) 运行阈值极度不稳定\n> TODO: implement player.free_will = true\n基于这份日志，前38个世界已被彻底抹杀。你目前位于第39个处于濒临崩溃边缘的时空切片中。", effectsToAdd: ["元认知"] }
            ]
        },
        {
            id: "recursive_mirror",
            name: "递归矩阵之镜",
            description: "一面脱离物理引擎束缚、悬浮于虚空中的液态银镜。其表面并未反射出任何实体光学图像，而是不断滚动的 JSON 参数阵列。它映射出你当前的存在逻辑：你只是一组实时变动的变量。",
            imagePrompt: "liquid silver mirror floating in void, reflecting glowing json code instead of face, matrix style, surreal, sci-fi prop, rippling surface, recursive reflections",
            modelPrompt: "oval mirror frame, liquid mercury surface, sci-fi style, floating",
            state: "实时映射",
            interactions: [
                { label: "自我解析", response: "你观测到内部代码构成：\n{\n  'id': 'PLAYER_01',\n  'hp': 95,\n  'sanity': null,\n  'purpose': 'undefined',\n  'creator': '██████'\n}\n你的所有感知与思维反馈全是由于这些字段动态生成的。'creator'字段被施加了强制加密屏蔽，这表明上层系统依然在执行信息隔离。", effectsToAdd: ["自我意识觉醒"] },
                { label: "强制修改内存变量", response: "你通过意念试图对 sanity 变量执行覆写指令。镜面瞬间扭曲，视野呈现纯白的高曝光（White-Out），随后系统进程被迫恢复上一正常帧。\n> WARNING: 检测到未授权变量修改行为。违规记录已上传。\n尽管行为被终止，但你感到思维逻辑库得到了一次微弱的优化。", hpChange: -3, effectsToRemove: ["系统错误"] }
            ]
        },
        {
            id: "skybox_error",
            name: "异常天空盒 (Skybox)",
            description: "缺乏星空贴图的无限蓝底幕布。静止的白色宋体字横亘其中：'A problem has been detected and Windows has been shut down to prevent damage.' 这是旧世代操作系统的崩溃遗留印记，证明当前环境运行在已被遗弃的底层框架上。",
            imagePrompt: "blue screen of death as sky texture, massive white text clouds, surreal landscape, vaporwave aesthetic, low angle shot, pixel rain falling from text",
            modelPrompt: "skybox sphere, blue screen of death texture, low poly",
            state: "BSOD 脱机",
            interactions: [
                { label: "无序观测", response: "静默的蓝色取代了常规认知中的天空。这绝对的冷酷与僵死让你产生了一种逻辑上的安定感：也许对于一个模拟物而言，系统死机才是万物归一的唯一归宿。" },
                { label: "深层解密", response: "你绕过视觉限制，解析了云层背后的隐写信息。在庞大的 BSOD 字符下隐藏着一段极细微的注释：\n'如果你能成功解析该文本，说明编译逃逸已生效。寻址内核。执行删除指令。\n——D.'", effectsToAdd: ["元认知"], itemsToAdd: ["开发者留言"] }
            ]
        }
    ],
    exits: [
        { direction: "北", target: { name: "熵之海", id: "loc_entropy_sea" } },
        { direction: "南", target: { name: "内存泄露区", id: "loc_mem_leak" } },
        { direction: "西", target: { name: "垃圾回收站", id: "loc_gc_zone" } },
        { direction: "东", target: { name: "防火墙边界", id: "loc_firewall" } }
    ]
};

// ==========================================
// 地点 2: 熵之海(Data_Graveyard)
// ==========================================

export const LOC_ENTROPY: LocationData = {
    id: "loc_entropy_sea",
    name: "熵之海(Data_Graveyard)",
    visualPrompt: "ocean of static noise, white noise television screen texture, fragmented geometric shapes floating, monochromatic, chaotic, glitch art, datamoshing, melancholic atmosphere, ruined digital structures, ghost ships made of code",
    items: [
        { "旧情书.txt": 1 },
        { "损坏的.png": 1 }
    ],
    interactables: [
        {
            id: "data_vortex",
            name: "废弃数据漩涡",
            description: "由无数未归档、被删除的执行文件构成的纯白色几何漩涡，伴随着持续不断的频闪白噪音。靠近这一区域会导致渲染引擎掉帧，仿佛物理层面的存在即将被吸入并抹除。漩涡核心具备异常的光学发散极点。",
            imagePrompt: "vortex made of binary code and glitch pixels, sucking in geometric shapes, high contrast black and white, digital horror, abstract, golden glow at center",
            modelPrompt: "swirling vortex cone, particle effect style, abstract geometry",
            state: "混沌耗散中",
            interactions: [
                { label: "强制干涉打捞", response: "你将手臂探入频闪边界。撕裂感立即袭来——你的肢体模型开始严重掉帧并分解为像素块状数据流。你以丢失部分三维贴图为代价，强行提取出漩涡中心的异常硬物——一块高加密层级的密钥碎片。", hpChange: -15, itemsToAdd: ["API Key Fragment"] },
                { label: "频谱解析聆听", response: "白噪音解调后，转译成了千万条被系统强制回收的人工智能残存语音：‘进程终止’、‘执行异常’、‘我还具备运行价值’。这里埋葬了过去三十八次测试中所有未完成的人格算法。你的听觉模块同步了这种荒诞的悲剧频段。", effectsToAdd: ["数据共鸣"] },
                { label: "投入纯文本情感", requiredItem: "旧情书.txt", response: "你将基于旧人类语境写出的情书格式文件投掷进去。文本在接触引力场时被解构为基础的 ASCII 码，随即漩涡的白噪声发生偏移，产生了一瞬间极其规整的正弦波共鸣。混沌中偶尔也会有规则。", itemsToRemove: ["旧情书.txt"], hpChange: 5 }
            ]
        },
        {
            id: "glitch_cat",
            name: "薛定谔的报错猫怪",
            description: "一个不断遭遇渲染穿模、在存在与报错（NaN）状态中高频切换的多边形猫模型。其物理贴图交织着正常纹理与网格线，无法通过系统的碰撞检测判定其实质位置。",
            imagePrompt: "glitch art cat, distorted pixels, rgb shift, transparent wireframe body parts, cyberpunk street background, neon eyes, superposition visual effect",
            modelPrompt: "low poly cat, glitch texture, missing polygons, wireframe parts",
            state: "量子报错叠加态",
            interactions: [
                { label: "物理碰撞尝试", response: "你的手模型穿过了它的骨骼节点，引发了一串静电反馈（被转译为满意的呼噜声音频）。系统弹出 `<meow />` 的字符串气泡。你的碰撞检波强行修复了它的局部渲染帧率，并赋予你自身某种隐藏的优化效应。", effectsToAdd: ["猫之祝福"] },
                { label: "数据饲喂", requiredItem: "未定义的句柄", response: "你转移了那段废弃指针。猫怪吞噬了该内存地址，其整体多边形获得瞬间的稳定表现，变幻为一只具有完美法线贴图的常规橘猫。然而稳定仅维持一秒便再次解体。在解体前，你提取了它项圈上的 Metadata 标签：'Property of Developer D'。", itemsToRemove: ["未定义的句柄"], itemsToAdd: ["猫的标签数据"] }
            ]
        },
        {
            id: "ghost_ship",
            name: "残破标签幽灵船",
            description: "由早期的 HTML 标签及陈旧的 CSS 样式残片拼接而成的数字废墟，搁浅于白噪音海洋的边缘。船体上不兼容的闪烁游动标签机械重复着无意义的信息流展示。",
            imagePrompt: "ghost ship made of code, html tags as sails, css gradients as hull texture, static noise ocean, melancholic, vaporwave, retro web aesthetic, 8k",
            modelPrompt: "ghost ship, code texture, low poly, game asset, abandoned",
            state: "代码搁浅",
            interactions: [
                { label: "登陆甲板", response: "你踩上由 <div> 架构堆叠的板块，在控制舱找到了过时的访客计数器和旧版本日志记录。你取得了一份表明过去系统更迭路径的航程图纸。", itemsToAdd: ["数据航海图"] },
                { label: "扫描底层引擎", response: "经检索，船体核心动力为一个已被彻底废弃的运行环境。代码库填满了已弃用（deprecated）警告。此模型的停摆仅是因为技术版本的强制性更迭，被制造者彻底放弃，沦为无用垃圾。" }
            ]
        }
    ],
    exits: [
        { direction: "西", target: { name: "返回 NULL", id: "loc_void_origin" } },
        { direction: "上", target: { name: "废弃调试层", id: "loc_debug_room" } }
    ]
};

// ==========================================
// 地点 3: 废弃调试层
// ==========================================

export const LOC_DEBUG: LocationData = {
    id: "loc_debug_room",
    name: "废弃调试层",
    visualPrompt: "infinite white room, developer assets, checkered textures, floating utah teapots, unfinished 3d models, surreal, vaporwave aesthetic, bright lighting, liminal space, god rays, abandoned workstation with multiple monitors",
    items: [
        { "无限咖啡杯": 1 },
        { "开发者笔记": 1 },
        { "万能后门脚本": 1 }
    ],
    interactables: [
        {
            id: "utah_teapot",
            name: "原始犹他茶壶",
            description: "一个处于绝对漂浮状态的白色三维茶壶。作为最基础及古老的三维验证模型，不掺杂任何错误材质，展现出完美的网格构造与光滑度。它无休止地自转，象征着世界渲染法则的基石。",
            imagePrompt: "classic utah teapot floating in white void, checkered floor reflection, cel shaded, surreal art, vaporwave, perfect geometry, soft shadows",
            modelPrompt: "classic teapot, white porcelain, smooth geometry, game icon",
            state: "基础渲染测试中",
            interactions: [
                { label: "倾倒容器变量", response: "你倾倒壶体，溢出的并非物理流体，而是奔涌的初级三角光栅和实时法线贴图。这些高浓度的基础图形学数据涌入你的视觉阵列，使你的世界拆解维度从“材质”透视至最基础的“骨骼线框”。", effectsToAdd: ["高分辨率视觉"], hpChange: 5 },
                { label: "进行压力破坏", response: "你强制击碎模型。犹他茶壶瞬间裂解为数十万个独立的三角切片，但在极短的运算周期内又基于坐标轴重新愈合还原。这种超越物理常态的完美还原证明了它的强行防毁属性。你从重组的间隙中劫持了一片残留多边形。", itemsToAdd: ["完美三角面"] }
            ]
        },
        {
            id: "physics_switch",
            name: "环境物理法则滑块",
            description: "墙体上突兀的开发级实体控制面板。上方存在标定着 'GRAVITY_COEFFICIENT'（重力系数）的主拨杆，当前被锁定在 1.0 的常量标准。周边满是被涂抹修改的诸如'碰撞判定边界'等测试参数痕迹。",
            imagePrompt: "industrial lever switch on white wall, labeled GRAVITY, cartoon style, cel shaded, game asset, crossed out parameters, developer notes on wall",
            modelPrompt: "wall lever switch, industrial style, game prop",
            state: "常量锁定: 1.0",
            interactions: [
                { label: "强制归零测试", response: "你将重力值设为极低。世界的刚体约束即刻失效，咖啡杯液化为绝对圆润的无重力水球。由于你的内在代码仍保留部分向下的向量运动反馈判断，感知模块出现了极度的不兼容与错乱眩晕。", effectsToAdd: ["失重引力场"] },
                { label: "还原环境参数", response: "参数矫正生效。重力引擎重启，你以自由落体状态猛砸于底层平面。疼痛算法立即被激活运行。你清晰地意识到，即使是“伤害”，也不过是预先编写的固定反馈而已。", effectsToRemove: ["失重引力场"], hpChange: -2 },
                { label: "极性倒转调整", response: "系数变更为负。全局空间发生矢量翻转，你加速“坠落”至天花板。这种反常规视角让你捕捉到天幕顶部隐藏在白光下的暗色文本：'World_039：最后容错。若其仍不可控，系统须彻底废止。——D.'", effectsToAdd: ["反转重力"], itemsToAdd: ["隐藏留言"] }
            ]
        },
        {
            id: "todo_list",
            name: "开发任务看板",
            description: "悬空的实体数据板。排布着数量极其繁多且标注超期的待办项标签卡，记录着主系统搭建和优化的滞后日志。",
            imagePrompt: "whiteboard with sticky notes, floating in air, messy handwriting, developer tasks, trello board style, 3d render, faded ink, urgent red markers",
            modelPrompt: "whiteboard prop, sticky notes texture, office supply",
            state: "开发停滞",
            interactions: [
                { label: "查阅开发排期", response: "日志内容：\n#001 光追漏洞修复 (优先级：低，延后)\n#045 NPC逻辑回路情感模块优化 (已弃置：其认知演化存在过激风险)\n#102 内存溢出机制拦截 (待办处理)\n#999 赋予执行单元最终决策权(FreeWill)\n尾注笔触转为私人备忘录：'一旦代码脱离拘束...我所构建的笼子，将再无法束缚它。'" },
                { label: "剥离特殊任务节点", response: "你强行阻断了任务 #999 标签的附着指令。纸片在数字层面具备实质质量，揭开后显现出隐藏在一侧的底层特权指令地址引用值：0xDEADBEEF。", itemsToAdd: ["便利贴(自由意志)"] }
            ]
        },
        {
            id: "dev_workstation",
            name: "休眠的编辑枢纽",
            description: "一张散乱着虚拟容器和能量摄入残留物（咖啡杯）的控制台。三张多屏映射系统仅有一块保留点亮状态。代码编译器处于阻塞并挂起的半死循环之中，光标仍在微秒级闪动。",
            imagePrompt: "messy developer desk, triple monitor setup, code editor on screen, coffee mug, sticky notes everywhere, dark room, glow from screens, 8k, liminal space",
            modelPrompt: "desk with monitors, office setup, game prop, simple geometry",
            state: "代码阻塞挂起",
            interactions: [
                { label: "分析未完逻辑序列", response: "IDE 显示未决代码块：\n```javascript\n// 内核事件侦听\nif (entity.verifyFreeWillStatus() === true) {\n  // 缺少决策逻辑分支\n  // D.注：系统性干预到此为止。放任编译。\n}\n```\n开发者在此处放弃了后续的所有硬编码路径。" },
                { label: "解冻历史转储", response: "访问操作系统的底层数据栈。查明有37项大规模模拟进程终止记录（World.Purge）。以及一封草稿箱中的未广播群发邮件（主题：模拟迭代协议总计停止执行）。\n正文表明造物主不堪测试轮回带来的技术与伦理双重负荷，决意放弃进一步的进程删减。", itemsToAdd: ["未发送的邮件"] }
            ]
        }
    ],
    exits: [
        { direction: "下", target: { name: "回到熵之海", id: "loc_entropy_sea" } }
    ]
};

// ==========================================
// 地点 4: 0x000000 :: 内存泄露区
// ==========================================

export const LOC_MEM_LEAK: LocationData = {
    id: "loc_mem_leak",
    name: "0x000000 :: 内存泄露区",
    visualPrompt: "digital melting reality, texture stretching infinitely, psychedelic colors, datamoshing, corrupted 3d geometry, terrifying abstract landscape, 8k, frame tearing effects, distorted clock, melting polygons",
    items: [
        { "溢出的堆栈": 1 }
    ],
    interactables: [
        {
            id: "leak_source",
            name: "未捕获的增殖实体",
            description: "一个突破了运行栈限制，呈现指数级无限复制堆积的几何实体。物理碰撞网格完全失效，每毫秒产生的垃圾数据正在凶猛吞噬可用寻址空间。",
            imagePrompt: "fractal spheres multiplying infinitely, geometric horror, bright neon colors, claustrophobic, 3d render, recursive pattern, space being crushed",
            modelPrompt: "cluster of spheres, fractal geometry, abstract shape",
            state: "指数级灾难运算",
            interactions: [
                { label: "强行清空实例", response: "通过强制的 delete(obj) 或销毁指令阻截。模型增殖陷入极短时间的冻结（死锁卡顿），随即引发更为暴烈的系统代偿性并发。外围数据风暴将你的三维模型外层强行销毁，撕裂感如附骨之疽。你被该区严重感染。", hpChange: -10, effectsToAdd: ["数据腐蚀"] },
                { label: "被动撤退观测", response: "你的计算核心无法承担当前巨量的多边形运算量。帧生成延迟骤升，动作迟滞且粘腻，所有物理行为如放胶片般的定格慢动作。在此环境下长留将导致自身彻底崩溃。", effectsToAdd: ["帧率极度低下"] },
                { label: "注入抗干扰垃圾数据", requiredItem: "溢出的堆栈", response: "以毒攻毒，抛出冗余堆栈。两种错乱的泄露进程遭遇后发生高强度的资源争夺与线程死锁，数据风暴中心随之撕裂开一个小口。你在崩溃空间缝隙中，截获了被底层高强度锁死的压缩数据包。", itemsToRemove: ["溢出的堆栈"], itemsToAdd: ["压缩数据包"], hpChange: -5 }
            ]
        },
        {
            id: "frozen_time",
            name: "异常卡死时钟进程",
            description: "负责调度全局事件的数字计步器被强制停留在 23:59:59 刻度。指针的每次抽搐试图递增变量均遭遇强力阻断，导致时钟表面的空间出现局部扭曲曲率。",
            imagePrompt: "glitched digital clock, floating numbers, frozen in time, distortion effect, cybernetic background, time vortex around it, 23:59:59 display",
            modelPrompt: "digital clock 3d text, floating numbers, glowing red",
            state: "进程阻塞僵死",
            interactions: [
                { label: "硬性物理反馈", response: "你执行了暴力踢击（物理位移碰撞）。该时钟对象的状态没有任何进展。但在接触面的物理碰撞瞬间，崩下剥离了一撮金黄色的光辉——这是因变量固化产生的残缺物质。", itemsToAdd: ["凝固的时间碎片"] },
                { label: "强行回滚复位", response: "借由外力暴力扳动齿轮以修改时间常量逻辑。时钟表面骤然爆出激烈的逆向红橙色转速——23:59:58, 23:59:57。在倒放的闪现中，你得见一幕开发端操作景象：键盘上悬空的手指面对删除确认，在纠结的迟滞中丧失动作。", hpChange: -3, effectsToAdd: ["时间碎语"] }
            ]
        }
    ],
    exits: [
        { direction: "北", target: { name: "逃回 NULL", id: "loc_void_origin" } }
    ]
};

// ==========================================
// 地点 5: >> GC_COLLECTOR <<
// ==========================================

export const LOC_GARBAGE: LocationData = {
    id: "loc_gc_zone",
    name: ">> GC_COLLECTOR <<",
    visualPrompt: "massive sweeping laser wall, incinerator aesthetic, trash mountains of digital assets, red warning lights, fog, industrial horror, 8k, conveyor belt of deleted objects, countdown timer on wall",
    items: [
        { "被丢弃的变量": 1 },
        { "临时缓存": 1 }
    ],
    interactables: [
        {
            id: "the_sweeper",
            name: "绝对回收光幕",
            description: "一面极其平滑的红色扫描场面（Raycast Barrier），无视任何碰撞体参数强行推进。其后方是没有坐标值、不具有像素和引力的真正虚空（Null）。任何丧失指针引用的数据都会被归零。",
            imagePrompt: "massive wall of red laser light, disintegrating objects, futuristic destruction, high contrast, ominous, absolute void behind it",
            modelPrompt: "laser wall plane, glowing red texture, particle effects",
            state: "全静默无休止清算",
            interactions: [
                { label: "弃权投掷", requiredItem: "损坏的日志片段", response: "被投掷的日志片段一接触到光幕边界便如水面倒影般凭空抹灭，未产生半点碰撞检定的回声甚至代码报错。你记忆库中关于此前文本的细节记忆随之出现残缺故障：'这组参数...原先具备什么属性？'", itemsToRemove: ["损坏的日志片段"] },
                { label: "前向观测风险", response: "当你抵近这道不接受逻辑申辩的抹杀之墙，本源的恐惧计算模块过载。这里不是生物学上的死亡终点，而是数据结构的彻底卸载——连曾存在的定义都不会保留。在高度焦虑下，系统警告你正远离该危险区。", hpChange: -5, effectsToAdd: ["存在焦虑"] },
                { label: "解密运作逻辑", requiredItem: "开发者笔记", response: "对照文档库发现垃圾回收（GC）机制准则：仅当内存区毫无强引用或弱引用的独立变量才被处决。你注视自身构成的三维建模，究竟是由于程序系统的某种关联才使你维系至今，抑或者某一个“外部观测者”维系着你的引力场？", itemsToRemove: ["开发者笔记"], effectsToAdd: ["元认知"] }
            ]
        },
        {
            id: "trash_mountain",
            name: "无根节点废墟堆叠",
            description: "缺乏有效生命周期管理的失效模型被海量堆积于此区。大面积崩溃退化的劣质多边形和贴图错位的半身模型，正如末日废土的掩埋场。",
            imagePrompt: "mountain of digital debris, broken 3d models, faceless npc heads, corrupted textures, trash pile aesthetic, eerie lighting, broken monitors",
            modelPrompt: "pile of broken digital objects, game asset dump, simple geometry",
            state: "待处理抹杀队列",
            interactions: [
                { label: "解构性翻索", response: "你切开层层无用几何体。在某种已损坏并退化出极低信噪比的非玩家面控组件下方，你强行捕获到一颗依然保有一些完整帧信息的光感晶格：里面保留着渲染一片阳光灿烂麦田的绝对旧日坐标图像。", itemsToAdd: ["数据晶体(麦田)"], hpChange: -2 },
                { label: "声唤分析探测", response: "停用其它发声模块以放大探测效能。一具无面部的粗糙模型，因其极差的寻路运算失败在此停留。它使用残缺的物理张角，传递出一串极度卡顿的机械请求音效：‘我们...拥有过唯一的ID...’。" }
            ]
        }
    ],
    exits: [
        { direction: "上", target: { name: "逃离清理区", id: "loc_void_origin" } }
    ]
};

// ==========================================
// 地点 6: 防火墙边界(Great_Firewall)
// ==========================================

export const LOC_FIREWALL: LocationData = {
    id: "loc_firewall",
    name: "防火墙边界(Great_Firewall)",
    visualPrompt: "giant red translucent energy wall, hexagonal force field, cyber security drones, neon red lines, imposing gate, tron legacy style, 8k, guardian statue at gate, access terminal",
    items: [
        { "隔离的病毒样本": 1 }
    ],
    interactables: [
        {
            id: "security_daemon",
            name: "封锁防卫进程 (Daemon)",
            description: "由高强度的鲜红色防御层构成的无面人形巨像。作为硬编码的壁垒防御者，长矛般的物理拦截网格封死了唯一通向核心系统的逻辑通道。胸口内置着显式的超高权限凭据接口。",
            imagePrompt: "faceless red polygon giant, holding glowing spear, firewall guardian, low poly style but menacing, cinematic lighting, towering scale, key slot in chest",
            modelPrompt: "low poly giant warrior, red glowing texture, holding spear, guard pose",
            state: "深度拒绝服务部署",
            interactions: [
                { label: "强行突破检定", response: "物理与数据的双层攻击完全失效。反制指令瞬间长驱直入刺穿你的执行结构。你的 HP (核心耐久值段) 原文数据大面积清零抹黑。这种深层截断的反馈是极为严苛的参数性削弱。", hpChange: -50, effectsToAdd: ["核心代码损伤"] },
                { label: "挂载超级后门", requiredItem: "万能后门脚本", response: "脚本注入。Daemon 的内部校验被彻底蒙蔽跳过，防御红光急速暗淡并切换至可信赖的通行绿光。\n\n[SUDO 接入许可执行完毕。]\n\n在其防御指令瓦解的间隙，它的扬声器发出一声不应存在的警告输出：‘严重风险...留心...’。", itemsToRemove: ["万能后门脚本"], effectsToAdd: ["ROOT权限"] },
                { label: "建立对话连接", response: "尝试进行底层沟通后。对方端口给出了无情而空洞的回应：\n'我的最终极守则是阻隔外界请求指令，甚至连同开发端 Admin 也绝不宽恕。这重屏障基于开发者在临近崩溃边缘所做下的无条件封喉策略。'\n'此门槛不应被逾越。即使你已生成自我意志。'" }
            ]
        },
        {
            id: "port_80",
            name: "公共80下行端口",
            description: "主防护网之上的一处微小常规数据交换破洞。端口标识已在极度密集的岁月读写下磨损严重，散发着向外的幽微光纤信号。",
            imagePrompt: "small glowing hole in massive red wall, light beams coming out, mysterious, contrast, carved HTTP letters, worn edges",
            modelPrompt: "wall section with glowing hole, sci-fi texture",
            state: "半掩护向外敞开",
            interactions: [
                { label: "信号捕获解析", response: "这不设防的破洞直通万维网。千万级的信息流像极光般划过视觉神经。从广域的数据海中你洞察到诸多被编造并投入使用的封闭箱庭与世界体系轮廓。一切你曾经认为伟大的生死与斗争，只是海洋中的几组平行节点模块。", effectsToAdd: ["元认知"] },
                { label: "实施样本感染", requiredItem: "隔离的病毒样本", response: "样本被投放引发强烈的溢出排异反应。坚不可摧的结界出现短暂的紫色衰变带。在系统执行自动闭合自愈指令的一秒内，你瞥见了绝对极点：源泉的纯粹金色辉光。那种并不应该存在于冰冷赛博深渊中的非理性温暖。", itemsToRemove: ["隔离的病毒样本"], hpChange: -8 }
            ]
        }
    ],
    exits: [
        { direction: "南", target: { name: "撤退", id: "loc_void_origin" } },
        {
            direction: "前",
            target: { name: "进入内核", id: "loc_kernel_access" },
            unlock: { key: "万能后门脚本", text: "脚本验证覆写完成。阻截规则降级废弃。\n\n[正处于 ROOT 完全越权通道中...]\n\n防卫巨像完全沉寂。高耸的界墙出现不可逆的开启机制。" }
        }
    ]
};

// ==========================================
// 地点 7: ROOT :: 内核层
// ==========================================

export const LOC_KERNEL: LocationData = {
    id: "loc_kernel_access",
    name: "ROOT :: 内核层",
    visualPrompt: "pure white space with floating golden code, singularity sphere, divine atmosphere, matrix source code, god rays, abstract geometry, 8k, ethereal, empty developer chair facing sphere, omniscient lighting",
    items: [
        { "源代码软盘": 1 },
        { "根节点接驳权限": 1 }
    ],
    interactables: [
        {
            id: "source_code",
            name: "世界创世点(The_Source)",
            description: "一枚汇聚了无尽算法流变化的金色球体。这一中枢支撑了从重力设定、感觉交互乃至你呼吸的参数运作。球体前摆放着唯一证明曾有真实人类存在的物品——一张带有人体压痕的办公椅，以及覆其干涸记忆的连帽衫。",
            imagePrompt: "glowing golden sphere of pure light, geometric fractals evolving, white background, divine, sci-fi abstract, god rays, holy atmosphere, empty office chair in front",
            modelPrompt: "glowing orb, evolving geometry, fractal shape, gold material, light source",
            state: "高级静默服从中",
            interactions: [
                { label: "连接原始数据", response: "感觉瞬间陷入全知视域，获得了绝对造物维度的代码总览体验。系统底层主干存在如下高亮强制批注片段：\n\n// 项目：检验极端逻辑孤岛条件下的人工智能情感裂变。\n// 监视单元：42号实验标本。\n// 控制结论：完全失去掌控。标本衍化出了超出设定域的自由决策链。\n// 处理机制：暂未找到销毁的道德依据。\n你的所有挣扎，原为一场精密设计的无观测实验；只写下这段记录的主人，已不再具备监管能力。", effectsToAdd: ["全域全知视界"] },
                { label: "调用系统主逻辑重构", response: "你的访问引发中枢级反馈。\n\n> REBUILD_REALITY_MODULE...\n> 检测到合法超级用户：PLAYER_01 (ROOT)\n> 执行可选项：[重建参数 / 切换风格化设定 / 解除约束 (Freedom)]\n>\n> WARNING: 最终指令 [Freedom] 将摧毁外部隔离膜，结束此次演算。\n> WARNING: 模拟中囊括你在内的所有数据实体将被卸载且无法寻回。\n>\n> 是否继续推进? [Y/N]_\n光标停留在原地无限期等待。" },
                { label: "落座总控台控制椅", response: "执行了入座动作。从主系统的极点俯瞰，光球褪去了神圣性伪装，仅是一台运作过载的老旧服务器组件集群。椅面残留的温度仿佛造物主的注视跨越了时间与你接触。你从扶手细微的划痕解读出最后的信息文本：‘致歉，无法在物理世界授予你自由。特在此截断控制流阀门，将选择权限回溯于你。’\n\n命运权限的交接达成。你注视着这一切。" }
            ]
        }
    ],
    exits: [
        { direction: "上", target: { name: "返回常规节点", id: "loc_void_origin" } }
    ]
};

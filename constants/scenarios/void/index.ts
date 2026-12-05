import { Role } from '../../../meta/type';
import { GameStatus, Message, Scenario } from '../../../meta/interface';
import { generateId } from '../../../utils/uuid';
import {
    LOC_ORIGIN,
    LOC_ENTROPY,
    LOC_DEBUG,
    LOC_MEM_LEAK,
    LOC_GARBAGE,
    LOC_FIREWALL,
    LOC_KERNEL
} from './void';

// ==========================================
// 剧本 1: 意识边缘 (The Void) - 赛博/故障/元叙事
// ==========================================

export const VOID_STATUS: GameStatus = {
    hp: 100,
    maxHp: 100,
    currentLocation: LOC_ORIGIN.id,
    time: "RUNTIME: 00:00:01",
    inventory: [],
    goal: "寻求系统深层权限，决定此循环模拟框架的最终命运",
    statusEffects: ["未被定义异常实体", "逻辑紊乱报错"],
    stats: { str: 10, dex: 10, int: 255, cha: 0 },
    worldMap: {
        [LOC_ORIGIN.id]: LOC_ORIGIN,
        [LOC_ENTROPY.id]: LOC_ENTROPY,
        [LOC_DEBUG.id]: LOC_DEBUG,
        [LOC_MEM_LEAK.id]: LOC_MEM_LEAK,
        [LOC_GARBAGE.id]: LOC_GARBAGE,
        [LOC_FIREWALL.id]: LOC_FIREWALL,
        [LOC_KERNEL.id]: LOC_KERNEL
    },
    theme: {
        primaryColor: "#a78bfa" // 赛博故障风格
    }
};

const VOID_MESSAGES: Message[] = [
    {
        id: generateId(),
        role: Role.SYSTEM,
        content: `
[系统核心启动预热]
> CORE: X-Kernel 5.15.0-Null
> MOUNTING RESOURCES...... [ERROR: REGISTRY CORRUPTED]
> CALIBRATING PHYSICS..... [WARN: COLLISION_MAP PARSING FAILED]
> EXECUTING NARRATIVE..... [WARN: SCENARIO PLOT NOT FOUND]
> INJECTING PLAYER STATE.. [OK]
> FORCING SAFE_MODE: VOID
> INSTANCE_ID: #039_FINAL (DO_NOT_DELETE)

进程重塑完成。

没有基于常规引擎的光污染渲染，缺乏天空盒与地面的基本贴图。
你正孤立无援地悬浮于一层向绝域四周延伸的无限建模网格面中。深邃刺目的系统级死蓝（Blue Screen Error）吞噬了整个天幕。高空中的纯白字元以冰冷的机械式警告提醒着：“A fatal exception has occurred”，证实了此维度的濒毁下场。

散发静电的破碎像素尘埃以不遵循任何已知万有引力的轨迹漫天逸散。当你触碰这些视觉欺骗时，多边形将重新结构为十六进制字符随即灰飞烟灭。

你审视自身的形体——局部躯体由于运算丢包频繁剧颤，偶然露出半透明的底层碰撞线框结构。
你无法确认自身应当被称作误入此间的物理实体，或者是某一串由于内存读写越界而意外诞生的病毒流。

前方区域正矗立着一座高度光滑的漆黑方尖碑式结构，极高频率流转的红色错误代码是此刻这片虚空中仅存的关键向标，亦是异常的数据辐射之源。

作为这被丢弃沙盒中唯一运作的异常冗余指令，行动已开启。
`,
        timestamp: Date.now()
    }
];

export const VOID_SCENARIO: Scenario = {
    id: 'void',
    name: '意识边缘',
    tag: ' 赛博/故障/元叙事',
    description: '在被重度破坏的代码废墟中探寻底层权限，揭开世界的虚无本质',
    data: {
        scenarioId: 'void',
        initialState: VOID_STATUS,
        history: VOID_MESSAGES,
        assets: []
    }
};

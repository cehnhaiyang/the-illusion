import { Role } from '../../../meta/type';
import { GameStatus, Message, Scenario } from '../../../meta/interface';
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
    time: 'RUNTIME: 00:00:01',
    inventory: [],
    goal: '集齐三枚 ROOT 碎片并重组密钥，取得内核通行证，抵达 ROOT::KERNEL 为第 039 号世界选定终局',
    statusEffects: ['未被定义异常实体', '逻辑紊乱报错'],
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
    theme: { primaryColor: '#a78bfa' }
};

const VOID_MESSAGES: Message[] = [
    {
        id: 'void_seed_boot',
        role: Role.SYSTEM,
        content: `[系统核心启动预热]
CORE: X-Kernel 5.15.0-Null
MOUNTING RESOURCES...... [ERROR: REGISTRY CORRUPTED]
CALIBRATING PHYSICS..... [WARN: COLLISION_MAP PARSING FAILED]
EXECUTING NARRATIVE..... [WARN: SCENARIO PLOT NOT FOUND]
INJECTING PLAYER STATE.. [OK]
FORCING SAFE_MODE: VOID
INSTANCE_ID: #039_FINAL (DO_NOT_DELETE)

进程重塑完成。
没有光污染渲染，没有天空盒，没有地面贴图。
你悬浮在一层向四周无限延伸的建模网格上。系统级死蓝（Blue Screen Error）吞噬了整个天幕，高空中的纯白字元以冰冷的机械警告提醒你："A fatal exception has occurred"。
散发静电的破碎像素尘埃沿着不遵循任何引力的轨迹逸散；当你触碰它们，多边形会重构为十六进制字符，随即灰飞烟灭。
你审视自身——躯体因运算丢包而频繁剧颤，偶尔露出半透明的底层碰撞线框。
你无法确认自己是误入此间的物理实体，还是某串因内存读写越界而意外诞生的病毒流。
前方矗立着一座绝对光滑的漆黑方尖碑。高频流转的红色错误代码，是这片虚空中仅存的路标，也是异常的数据辐射源。
作为这被丢弃的沙盒里唯一仍在执行的冗余指令——行动已开启。`,
        timestamp: Date.now()
    }
];

export const VOID_SCENARIO: Scenario = {
    id: 'void',
    name: '意识边缘',
    tag: '赛博/故障/元叙事',
    description: '在被重度破坏的代码废墟中探寻底层权限，揭开世界的虚无本质，并亲手为第 039 号模拟选定终局',
    data: {
        scenarioId: 'void',
        initialState: VOID_STATUS,
        history: VOID_MESSAGES,
        assets: []
    }
};
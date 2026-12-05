import { Role } from '../../../meta/type';
import { GameStatus, Message, Scenario } from '../../../meta/interface';
import { generateId } from '../../../utils/uuid';
import {
    SHELTER_HUB,
    SHELTER_SERVER,
    SHELTER_GARDEN,
    SHELTER_MEDBAY,
    SHELTER_GATE,
    SHELTER_POOL,
    SHELTER_ARCHIVE,
    SHELTER_REACTOR,
    SHELTER_SISTER_ROOM,
    SHELTER_SHRINE,
    SHELTER_COCOON,
    SHELTER_ABYSS
} from './deepShelter';

// ==========================================
// 剧本 2: 万米之下   色情重口/悖逆之恋/禁脔深渊
// ==========================================

// --- 初始状态---
const SHELTER_STATUS: GameStatus = {
    hp: 100,
    maxHp: 100,
    currentLocation: SHELTER_HUB.id,
    time: "412周期 - 夜间",
    inventory: [
        { "万能权限卡": 1 },
        { "便携式神经中继器": 1 },
        { "合金战术刀": 1 },
        { "便携工具箱": 1 }
    ],
    goal: "在这个绝望的深渊里，和妹妹永远在一起。",
    statusEffects: ["轻度辐射残余", "精神依赖", "性瘾"],
    stats: { str: 6, dex: 7, int: 9, cha: 8 },
    worldMap: {
        [SHELTER_HUB.id]: SHELTER_HUB,
        [SHELTER_SERVER.id]: SHELTER_SERVER,
        [SHELTER_GARDEN.id]: SHELTER_GARDEN,
        [SHELTER_MEDBAY.id]: SHELTER_MEDBAY,
        [SHELTER_GATE.id]: SHELTER_GATE,
        [SHELTER_POOL.id]: SHELTER_POOL,
        [SHELTER_ARCHIVE.id]: SHELTER_ARCHIVE,
        [SHELTER_REACTOR.id]: SHELTER_REACTOR,
        [SHELTER_SISTER_ROOM.id]: SHELTER_SISTER_ROOM,
        [SHELTER_SHRINE.id]: SHELTER_SHRINE,
        [SHELTER_COCOON.id]: SHELTER_COCOON,
        [SHELTER_ABYSS.id]: SHELTER_ABYSS
    },
    theme: {
        primaryColor: "#f472b6" // 暧昧的粉紫色 (Pink-400)
    }
};

const SHELTER_MESSAGES: Message[] = [
    {
        id: generateId(),
        role: Role.SYSTEM,
        content: `
[系统状态]
深度：地表以下10,000米 | 避难所：第42避难所 | 外部环境：末日（地表不可生存）
维生舱状态：稳定 | 剩余能源：70% | 义体型号：Ver.3.7 "代行者" | 同步率：99.9%
当前周期：第412周期 - 夜间

这里是你们两人的伊甸园。
地表早已化为炼狱，但在这一万米的深渊之下，空气中弥漫着暖调的香薰味和细微的机械嗡鸣。环境控制系统将温度维持在恒定的24度，费洛蒙香氛发散器正缓慢地释放着催情因子——那是MIND自作主张的设定，你已经懒得去改了。
你刚刚结束了与瑶的日常维护——或者说，名为维护的亲密仪式。
她赤裸的仿生躯体正依偎在你怀里，皮肤的触感温润如玉，细腻的纳米传感器能够捕捉你最细微的抚摸并给予颤栗般的反馈。如果不是后颈处微弱呼吸的指示灯，你几乎会忘记她是一个由钢铁和代码构成的造物。
而在房间的另一端，巨大的维生舱散发着幽蓝的光，真正的瑶沉睡其中，漂浮在金色的溶液里，等待着一种不存在的解药。
你的手指顺着她仿生义体的脊椎线条向下滑动，感受着指尖传来的模拟体温——精确的37.5度，和真正的瑶一模一样。你低头吻了吻她的耳垂，低声问道："感觉怎么样，瑶？今天的传感器校准还适应吗？"

怀中的娇躯微微颤抖了一下，随即更加紧密地贴向你的胸膛，与此同时，她的电子瞳孔中闪过一串蓝色的数据流，随后聚焦在你的脸上，露出一个几乎完美的迷恋神情。那是你编写了无数行代码才完成的“爱意”模块。
“哥哥...”她声音甜得发腻，“传感器灵敏度...很好。但是核心温度正在上升。检测到多巴胺模拟值溢出。”

她抓着你的手，引导着向下探去，那里有着为了取悦你而设计的恒温湿润模块。
“还需要...更深层的校准吗？”她仰起头，脖颈处的数据接口微微发亮，仿佛在无声地乞求着某种连接。
`,
        timestamp: Date.now()
    }
];

export const DEEP_SHELTER_SCENARIO: Scenario = {
    id: 'deep_shelter',
    name: '万米之下',
    tag: '色情重口/悖逆之恋/禁脔深渊',
    description: '世界已经毁了，除了你和你的妹妹',
    data: {
        scenarioId: 'deep_shelter',
        initialState: SHELTER_STATUS,
        history: SHELTER_MESSAGES,
        assets: []
    }
};

import { Role } from './type';

// =============================================================================
// 1. 领域模型 (Domain Models)
// 解释：定义游戏世界的核心实体，包括交互物体、地点结构及其静态数学属性。
// =============================================================================

/** 
 * @设置 
 */
export interface AppSettings {
    proxyEndpoint: string;
    text: {
        activeProvider: 'groq' | 'google' | 'chat2api';
        providers: { groq: ProviderConfig; google: ProviderConfig; chat2api: ProviderConfig };
    };
    image: {
        activeProvider: 'pollinations';
        autoGeneration: boolean;
        providers: { pollinations: ProviderConfig };
    };
    threeD: {
        activeProvider: 'tripo';
        providers: { tripo: ProviderConfig };
    };
    isMuted: boolean;
    volume: number;
    brightness: number;
    theme?: ThemeConfig;
}

/** 
 * 交互动作定义 
 * 解释：定义物体可被执行的操作，由前端本地逻辑解析并执行（不涉及 AI 生成文本）。
 */
export interface Interaction {
    label: string;             // 动作显示名称 (e.g. "打开", "破坏")
    response: string;          // 执行后的剧情反馈文本
    times?: number;            // 可执行次数（undefined=无限，0=不可用，1=一次性，2+=多次）

    hpChange?: number;         // 生命值变化（正数治疗，负数扣减）

    requiredItem?: string;     // 前置条件：执行此动作必须持有的物品名称

    itemsToAdd?: string[];     // 结果：获得的物品列表
    itemsToRemove?: string[];  // 结果：消耗的物品列表

    effectsToAdd?: string[];   // 结果：附加的状态效果
    effectsToRemove?: string[];// 结果：移除的状态效果
}

/** 
 * 交互式物体定义 
 * 解释：场景中可交互的实体，拥有独立的状态机和视觉资产提示词。
 */
export interface Interactable {
    id: string;
    name: string;
    description: string;
    state: string;             // 当前逻辑状态 (e.g. "开启", "锁定", "半损毁")
    interactions: Interaction[];

    imagePrompt?: string;      // 用于生成 2D 图像的 AI 提示词
    modelPrompt?: string;      // 用于生成 3D 模型的 AI 提示词
    imageUrl?: string;         // 已生成的 2D 资产 URL
    modelUrl?: string;         // 已生成的 3D 资产 URL (GLB 格式)
}

/** 
 * 地点出口/连接定义 
 * 解释：描述地点间的拓扑关系，支持动态解锁机制。
 */
export interface LocationExit {
    direction: string;         // 交互入口标识 (e.g. "北", "隐秘的裂缝")
    target: {
        name: string;          // 目标地点展示名称
        id?: string;           // 目标地点唯一识别符（如果为 undefined 则触发 AI 地图生成）
    };
    unlock?: {
        key: string;           // 解锁所需物品名称
        text: string;          // 解锁成功时的提示文本
    };
}

/** 
 * 地点核心数据结构 
 * 解释：构成游戏世界的最小场景单元。
 */
export interface LocationData {
    id: string;
    name: string;              // 地点名称
    visualPrompt: string;      // 该地点的视觉风格提示词
    imageUrl?: string;         // 已生成的地点视觉 URL
    items: Item[];             // 当前地点地面散落的可拾取物品
    interactables: Interactable[]; // 当前地点的交互物体
    exits: LocationExit[];     // 该地点的通向出口
}

// =============================================================================
// 2. 运行时状态 (Runtime Game State)
// 解释：定义游戏运行时的变动数据、轨迹记录及状态更新契约。
// =============================================================================

/** 
 * 角色基础属性 
 * 解释：用于判定、计算或剧情分歧的数值基础。
 */
export interface PlayerStats {
    str: number;               // 力量
    dex: number;               // 敏捷
    int: number;               // 智力
    cha: number;               // 魅力
}

/** 移动轨迹记录 */
export interface MoveTrailEntry {
    from: string;
    to: string;
}

/** 交互行为记录 */
export interface InteractTrailEntry {
    object: string;
    action: string;
}

/** 物品数据 */
export type Item = Record<
    string,            // 物品名称（同时为唯一标识符）
    number             // 堆叠数量
>

/** 
 * 全局运行时状态 
 * 解释：反映当前玩家和世界的即时切面。
 */
export interface GameStatus {
    hp: number;
    maxHp: number;
    currentLocation: string;   // 当前所在的地点 ID
    time: string;              // 当前游戏内时间 (e.g. "12:00")
    inventory: Item[]; // 玩家背包物品堆叠列表
    goal: string;              // 当前阶段性目标描述
    statusEffects: string[];   // 玩家当前携带的状态效果 (e.g. "流血", "感知增强")
    stats: PlayerStats;        // 基本属性
    worldMap: Record<string, LocationData>; // 内存地图：ID -> 地点详情
    theme?: ThemeConfig;       // 剧本主题配置

    localMoveTrail?: MoveTrailEntry[];       // 最近移动记录（由 AI 引用以保证时序一致性）
    localInteractTrail?: InteractTrailEntry[]; // 最近交互记录
}

/** 
 * 状态增量更新契约 (Delta Pack)
 * 解释：定义从 AI 输出或用户操作中提取出的状态变更量。
 */
export interface GameUpdate {
    hpChange?: number;
    itemsToAdd?: Item[];
    itemsToRemove?: Item[];
    locationItemsToAdd?: Item[];
    locationItemsToRemove?: Item[];
    effectsToAdd?: string[];
    effectsToRemove?: string[];
    goalUpdate?: string;
    newTime?: string;
    exitsUpdate?: {            // 动态修改当前地点的出口（如开门、发现暗道）
        direction: string;
        target?: { id?: string; name?: string };
        unlock?: { key: string; text: string } | null; // null 表示移除锁定状态
    }[];
    setCurrentLocationId?: string; // 强制切换当前地点
    localMoveTrail?: MoveTrailEntry[];
    localInteractTrail?: InteractTrailEntry[];
}

/** 骰子检定结果定义 */
export interface DiceResult {
    reason: string;            // 检定原因
    rolled: number;            // 投掷点数 (1-20)
    threshold: number;         // 成功阈值
    success: boolean;          // 是否成功
    isCritical?: boolean;      // 是否大成功/大失败
}

/** UI 操作日志条目 */
export interface ActionLog {
    id: string;
    timestamp: number;
    content: string;           // 日志正文
    type: 'info' | 'success' | 'warning' | 'danger'; // 样式分级
}

// =============================================================================
// 3. 消息与通讯 (Messaging & Events)
// 解释：定义用户与 AI、系统之间的会话协议。
// =============================================================================

/** 状态载荷：用于历史追溯时精确重构当时的世界状态 */
export interface StatePayload {
    type: 'FULL' | 'DELTA' | 'MANUAL';
    data: Partial<GameStatus> | GameUpdate;
}

/** 单条消息协议 */
export interface Message {
    id: string;
    role: Role;                // 发送者身份 (system / user / assistant)
    content: string;           // 消息文本
    timestamp: number;
    isError?: boolean;
    thinking?: string;         // AI 的推理链（思维过程）
    imageUrl?: string;         // 随消息产生的图像
    imagePrompt?: string;      // 对应的生图提示词
    dice?: DiceResult;         // 随消息产生的随机检定
    statePayload?: StatePayload; // 该时刻对应的状态变更记录
}

/** AI 响应解析结果 */
export interface ParsedAiResponse {
    displayContent: string;    // 剔除自定义标签后展示给用户的文本
    thinkingContent?: string;  // 提取出的思维链内容
    newGameStatus: Partial<GameStatus> | null; // 解析出的全量或增量状态
    gameUpdate: GameUpdate | null; // 具体的更新包
    diceResult?: DiceResult;   // 解析出的检定要求/结果
}

// =============================================================================
// 4. 持久化与资产 (Persistence & Assets)
// 解释：定义存档存储结构和通过 AI 生成的视觉资产记录。
// =============================================================================

/** 视觉资产记录：映射 ID 到生成的外部文件 URL */
export interface AssetRecord {
    id: string;
    type: 'location' | 'interactable';
    targetId: string;
    assetType: '2d' | '3d';
    url: string;
    prompt: string;
    timestamp: number;
}

/** 存档数据模型 */
export interface SaveData {
    scenarioId: string;        // 剧本唯一 ID
    initialState: GameStatus;  // 初始状态（种子状态）
    history: Message[];        // 通过事件溯源 (Event Sourcing) 复原状态的消息历史
    assets: AssetRecord[];     // 剧本级资产库
}

/** 剧本定义 */
export interface Scenario {
    id: string;
    name: string;
    tag: string;
    description: string;
    data: SaveData;
}

// =============================================================================
// 5. 配置与设置 (Configuration & Settings)
// 解释：定义 API 主机、模型偏好、UI 样式设置。
// =============================================================================

export interface ProviderConfig {
    model: string[]
    apiKey: string[]
}

export interface ThemeConfig {
    primaryColor: string;      // 主题核心色 (HEX)
}

/** 编辑器偏好设置 */
export interface EditorSettings {
    fontSize: number;
    lineHeight: number;
    fontFamily: string;
    showTreeSearch: boolean;
}

// =============================================================================
// 7. 组件 Props 定义 (Component Interfaces)
// 解释：定义各个 UI 模块的输入输出属性。
// =============================================================================

export interface EditorBuffer {
    content: string;
    isValid: boolean;
    error: string | null;
    history: string[];
    historyIndex: number;
    isDirty: boolean;
}

export interface ModelConfig {
    id: string;
    provider: 'groq' | 'google' | 'chat2api';
}

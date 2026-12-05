/**
 * AI 输出格式规范定义 (Schema Definitions)
 * 集中管理所有发送给 AI 的格式约束，确保 System Prompt 的一致性。
 * 使用带注释的 JSON 模板来指导模型的输出格式。
 */

// ==========================================
// 0. 思维链 (Thinking Process)
// ==========================================
export const THINK_SCHEMA = `
[意图分析]：(分析玩家行动背后的真实心理与预期)
[状态检定]：(判断是否需要执行 D20 检定，计算难度系数与影响因素)
[物理逻辑]：(推演行动在物理世界产生的连锁反应)
[叙事规划]：(构思感官细节描写的侧重点，维持氛围的一致性)
`;

// ==========================================
// 1. 游戏状态 (Game State) - 全量同步/新地点
// ==========================================
export const GAME_STATE_SCHEMA = `{
  "hp": 80,
  "maxHp": 100,
  "time": "23:45",
  "theme": {
    "primaryColor": "#ff0000"
  },
  "inventory": [
    { "绷带": 3 },
    { "手电筒": 1 }
  ],
  "goal": "逃离地铁站",
  "statusEffects": ["饥饿"],
  "stats": { "str": 6, "dex": 8, "int": 4, "cha": 3 },
  "currentLocation": "loc_subway_platform_01",
  "worldMap": {
    "loc_subway_platform_01": {
      "id": "loc_subway_platform_01",
      "name": "废弃地铁站台",
      "visualPrompt": "abandoned subway platform, flickering fluorescent lights, eerie atmosphere, trash on floor, cinematic lighting, 8k, wet reflections on tile, volumetric fog",
      "items": [
        { "铁管": 1 },
        { "旧报纸": 1 }
      ],
      "exits": [
        { "direction": "北", "target": { "name": "检票口" } },
        { 
          "direction": "东", 
          "target": { "name": "员工休息室" },
          "unlock": { 
            "key": "门禁卡", 
            "text": "门禁卡划过读卡器，指示灯从红转绿。锁芯发出沉闷的咔哒声。"
          }
        },
        { "direction": "回头", "target": { "name": "隧道", "id": "prev_loc_id" } }
      ],
      "interactables": [
        {
          "id": "vending_machine",
          "name": "自动售货机",
          "description": "一台老旧的售货机，里面的饮料似乎过期了。",
          "imagePrompt": "old rusty vending machine, dirty glass, 8k",
          "modelPrompt": "old vending machine, low poly",
          "state": "通电",
          "interactions": [
            { "label": "踢一脚", "times": 1, "response": "你踢了一脚，掉出一罐过期饮料。", "hpChange": -1, "itemsToAdd": ["过期饮料"] },
            { "label": "观察内部", "response": "透过脏污的玻璃，你看到里面还有几罐饮料，但都已经过期多年。" }
          ]
        }
      ]
    }
  }
}`;

// ==========================================
// 2. 增量更新 (Game Update) - 局部交互
// ==========================================
export const GAME_UPDATE_SCHEMA = `{
  "hpChange": -5,
  "itemsToAdd": [{ "生锈钥匙": 1 }],
  "itemsToRemove": [{ "绷带": 2 }],
  "locationItemsToAdd": [{ "空弹壳": 1 }],
  "locationItemsToRemove": [{ "生锈钥匙": 1 }],
  "effectsToAdd": ["中毒"],
  "effectsToRemove": ["饥饿"],
  "goalUpdate": "寻找解药",
  "newTime": "00:15",
  "exitsUpdate": [
    { "direction": "东", "unlock": null },
    { "direction": "南", "target": { "id": "loc_secret_room" }, "unlock": { "key": "生锈钥匙", "text": "你转动钥匙，陈旧的门轴发出了刺耳的磨损声。" } }
  ],
  "setCurrentLocationId": "loc_subway_exit_01"
}`;

// ==========================================
// 3. 检定结果 (Dice Roll)
// ==========================================
export const DICE_XML_SCHEMA = `<dice reason="试图撬开电子锁 (DEX)" rolled="14" threshold="12" success="true" />`;

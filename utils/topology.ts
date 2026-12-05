/** 方向反义映射表，用于拓扑自动连接 */
export const REVERSE_DIR_MAP: Record<string, string> = {
  '北': '南', '南': '北',
  '东': '西', '西': '东',
  '上': '下', '下': '上',
  '左': '右', '右': '左',
  '前': '后', '后': '前',
  '内': '外', '外': '内',
  '里': '外', '入': '出',
  '进': '出', '出': '进',
  'north': 'south', 'south': 'north',
  'east': 'west', 'west': 'east',
  'up': 'down', 'down': 'up'
};

/** 判断两个方向是否互为反义（支持模糊包含匹配） */
export const areDirectionsOpposite = (dirA: string, dirB: string): boolean => {
  if (REVERSE_DIR_MAP[dirA] === dirB) return true;
  for (const key in REVERSE_DIR_MAP) {
    if (dirA.includes(key) && dirB.includes(REVERSE_DIR_MAP[key])) {
      return true;
    }
  }
  return false;
};

/** 中间状态：记录待处理的移动请求（用于拓扑连接） */
export interface PendingMove {
  fromId: string;
  viaExitDirection: string;
  viaExitName: string;
}

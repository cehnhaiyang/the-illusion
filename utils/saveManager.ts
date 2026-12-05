import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { SaveData, AssetRecord } from '../meta/interface';

/**
 * 导出存档为压缩包
 * 结构：
 * - initialstate.json
 * - history.json
 * - assets/locations/{locationId}.png
 * - assets/interactables/{interactableId}.png
 * - assets/interactables/{interactableId}.glb
 */
export async function exportSaveAsZip(saveData: SaveData): Promise<void> {
  const zip = new JSZip();

  // 1. 添加世界初始状态
  zip.file('initialstate.json', JSON.stringify(saveData.initialState, null, 2));

  // 2. 添加历史记录
  zip.file('history.json', JSON.stringify(saveData.history, null, 2));

  // 3. 添加资产文件
  const assetsFolder = zip.folder('assets');
  if (!assetsFolder) throw new Error('Failed to create assets folder');

  const locationsFolder = assetsFolder.folder('locations');
  const interactablesFolder = assetsFolder.folder('interactables');

  if (!locationsFolder || !interactablesFolder) {
    throw new Error('Failed to create asset subfolders');
  }

  // 处理每个资产
  for (const asset of saveData.assets) {
    try {
      // 从 URL 获取资产数据
      const response = await fetch(asset.url);
      const blob = await response.blob();

      // 确定文件扩展名
      const ext = asset.assetType === '3d' ? 'glb' : 'png';
      const filename = `${asset.targetId}.${ext}`;

      // 根据类型放入对应文件夹
      if (asset.type === 'location') {
        locationsFolder.file(filename, blob);
      } else if (asset.type === 'interactable') {
        interactablesFolder.file(filename, blob);
      }
    } catch (error) {
      console.error(`Failed to fetch asset ${asset.targetId}:`, error);
      // 继续处理其他资产
    }
  }

  // 4. 生成并下载压缩包
  const content = await zip.generateAsync({ type: 'blob' });
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');

  // @ts-ignore - Handle ESM default export vs CommonJS
  const saveAs = FileSaver.saveAs || FileSaver;
  saveAs(content, `illusion-save-${timestamp}.zip`);
}

/**
 * 从压缩包导入存档
 */
export async function importSaveFromZip(file: File): Promise<SaveData> {
  const zip = await JSZip.loadAsync(file);

  // 1. 读取世界初始状态
  const initialStateFile = zip.file('initialstate.json');
  if (!initialStateFile) {
    throw new Error('Missing initialstate.json in archive');
  }
  const initialStateText = await initialStateFile.async('text');
  const initialState = JSON.parse(initialStateText);

  // 2. 读取历史记录
  const historyFile = zip.file('history.json');
  if (!historyFile) {
    throw new Error('Missing history.json in archive');
  }
  const historyText = await historyFile.async('text');
  const history = JSON.parse(historyText);

  // 3. 读取资产文件
  const assets: AssetRecord[] = [];
  const assetsFolder = zip.folder('assets');

  if (assetsFolder) {
    // 处理地点资产
    const locationsFolder = zip.folder('assets/locations');
    if (locationsFolder) {
      const locationFiles = Object.keys(zip.files).filter(path =>
        path.startsWith('assets/locations/') && !path.endsWith('/')
      );

      for (const path of locationFiles) {
        const file = zip.file(path);
        if (file) {
          const blob = await file.async('blob');
          const url = URL.createObjectURL(blob);
          const filename = path.split('/').pop() || '';
          const targetId = filename.replace(/\.(png|jpg|jpeg)$/, '');

          assets.push({
            id: `asset_${Date.now()}_${Math.random()}`,
            type: 'location',
            targetId,
            assetType: '2d',
            url,
            prompt: '',
            timestamp: Date.now()
          });
        }
      }
    }

    // 处理物体资产
    const interactablesFolder = zip.folder('assets/interactables');
    if (interactablesFolder) {
      const interactableFiles = Object.keys(zip.files).filter(path =>
        path.startsWith('assets/interactables/') && !path.endsWith('/')
      );

      for (const path of interactableFiles) {
        const file = zip.file(path);
        if (file) {
          const blob = await file.async('blob');
          const url = URL.createObjectURL(blob);
          const filename = path.split('/').pop() || '';
          const isGlb = filename.endsWith('.glb');
          const targetId = filename.replace(/\.(png|jpg|jpeg|glb)$/, '');

          assets.push({
            id: `asset_${Date.now()}_${Math.random()}`,
            type: 'interactable',
            targetId,
            assetType: isGlb ? '3d' : '2d',
            url,
            prompt: '',
            timestamp: Date.now()
          });
        }
      }
    }
  }

  // 4. 构造完整的 SaveData
  return {
    scenarioId: initialState.currentLocation?.id || 'void',
    initialState,
    history,
    assets
  };
}

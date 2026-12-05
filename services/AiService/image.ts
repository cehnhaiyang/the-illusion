// ==========================================
// 图像生成服务
// 使用 Pollinations.ai (Flux 模型)
// 修正：使用 https://gen.pollinations.ai/image/ 接口
// ==========================================

/**
 * 将 Blob 对象转换为 Base64 字符串
 */
async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert image to base64"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 根据提示词生成图片，返回 Base64 格式的图片数据
 */
export async function generateImage(prompt: string, apiKey?: string): Promise<string> {
  const finalApiKey = apiKey || '';

  // 限制 Prompt 长度
  const safePrompt = prompt.slice(0, 1000);
  const seed = Math.floor(Math.random() * 100000000);

  // 构建基础 URL
  // 修正：使用 gen.pollinations.ai 域名
  const encodedPrompt = encodeURIComponent(safePrompt);
  const baseUrl = `https://gen.pollinations.ai/image/${encodedPrompt}`;

  const params = new URLSearchParams();
  params.append('model', 'flux');
  params.append('width', '1366');
  params.append('height', '768');
  params.append('seed', seed.toString());
  params.append('enhance', 'true'); // 启用自动优化

  // 如果有 Key，请求无水印版本
  if (finalApiKey) {
    params.append('nologo', 'true');
  } else {
    params.append('nologo', 'false');
  }

  const finalUrl = `${baseUrl}?${params.toString()}`;

  // 构建请求头
  const headers: HeadersInit = {};
  if (finalApiKey) {
    headers['Authorization'] = `Bearer ${finalApiKey}`;
  }

  try {
    const response = await fetch(finalUrl, {
      method: 'GET',
      headers: headers
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`图像生成失败 (${response.status}): ${errorText.slice(0, 200)}`);
    }

    const blob = await response.blob();
    return await blobToBase64(blob);

  } catch (error) {
    console.error("Image Generation Error:", error);
    throw error;
  }
}


// ==========================================
// 高级程序化音频引擎 (Advanced Procedural Audio Engine)
// 特性：实时合成、环境氛围、混响空间、动态音效
// ==========================================

class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  
  private isMuted: boolean = false;
  private globalVolume: number = 0.5;
  
  // 追踪环境音节点以便停止
  private ambientNodes: AudioNode[] = [];
  private isAmbientPlaying: boolean = false;

  constructor() {
    // 懒加载
  }

  /**
   * 初始化音频上下文
   */
  public init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass({ latencyHint: 'interactive' });
      
      // 1. 主控链路
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.globalVolume;
      this.masterGain.connect(this.ctx.destination);

      // 2. 混响总线 (生成程序化脉冲响应)
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.generateImpulseResponse(2.0, 2.0); // 2秒混响
      // 创建混响混合
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.3; // 混响湿声比例
      this.reverbNode.connect(reverbGain);
      reverbGain.connect(this.masterGain);

      // 3. 通道分离
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.masterGain);       // 干声
      this.sfxGain.connect(this.reverbNode);       // 发送至混响

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.4; 
      this.ambientGain.connect(this.masterGain);   // 环境音通常不需要太多额外混响，或者走单独处理

      console.log('Audio Engine v2 Initialized');
    } catch (e) {
      console.error('Audio initialization failed:', e);
    }
  }

  /**
   * 设置全局静音状态
   */
  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain) {
      const now = this.ctx?.currentTime || 0;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.globalVolume, now, 0.1);
    }
    
    if (!muted && !this.isAmbientPlaying) {
        this.startAmbience();
    } else if (muted) {
        this.stopAmbience();
    }
  }

  /**
   * 设置全局音量
   */
  public setVolume(vol: number) {
    this.globalVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && !this.isMuted) {
      const now = this.ctx?.currentTime || 0;
      this.masterGain.gain.setTargetAtTime(this.globalVolume, now, 0.1);
    }
  }

  /**
   * 生成混响脉冲响应 (Impulse Response)
   * 模拟一个巨大的空旷空间
   */
  private generateImpulseResponse(duration: number, decay: number): AudioBuffer {
    const sampleRate = this.ctx!.sampleRate;
    const length = sampleRate * duration;
    const impulse = this.ctx!.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const n = i / length; // 归一化进度
      // 指数衰减噪音
      const val = (Math.random() * 2 - 1) * Math.pow(1 - n, decay);
      left[i] = val;
      right[i] = val;
    }
    return impulse;
  }

  /**
   * 启动环境音效 (Dark Drone)
   * 使用过滤后的噪音 + 低频振荡，制造科幻氛围
   */
  public startAmbience() {
    if (!this.ctx || this.isAmbientPlaying || this.isMuted) return;
    this.init();

    // 创建粉红噪音作为底色
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // 补偿增益
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // 低通滤波器，去除高频刺耳声
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 120; // 很低沉

    // LFO 调制滤波器频率，制造呼吸感
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.15; // 缓慢变化

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 80; // 调制深度

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // 连接图
    noise.connect(filter);
    filter.connect(this.ambientGain!);

    noise.start();
    lfo.start();

    this.ambientNodes = [noise, lfo, filter, lfoGain];
    this.isAmbientPlaying = true;
  }

  public stopAmbience() {
    this.ambientNodes.forEach(node => {
        try {
            if (node instanceof AudioBufferSourceNode || node instanceof OscillatorNode) {
                node.stop();
            }
            node.disconnect();
        } catch(e) {} // 忽略已停止节点的错误
    });
    this.ambientNodes = [];
    this.isAmbientPlaying = false;
  }

  // ==========================================
  // SFX 合成方法
  // ==========================================

  /**
   * 播放包络音 (ADSR)
   */
  private playEnvelopeTone(
    freq: number, 
    type: OscillatorType, 
    startTime: number, 
    duration: number,
    vol: number = 0.5
  ) {
    if (!this.ctx || !this.sfxGain) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    
    // 简单的 Attack-Decay 包络
    const attack = 0.01;
    const release = 0.1;
    
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration + release);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(startTime);
    osc.stop(startTime + duration + release);
  }

  // ---------------- 公共音效接口 ----------------

  public playClick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // 短促的高科技"滴"声
    this.playEnvelopeTone(1200, 'sine', now, 0.03, 0.1);
    this.playEnvelopeTone(2000, 'triangle', now, 0.01, 0.05);
  }

  public playSend() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // 快速上扫频
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(now + 0.25);
  }

  public playTypewriter() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    // 过滤过的白噪音，听起来像数据流
    const bufferSize = this.ctx.sampleRate * 0.02; // 20ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3000;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.1 + Math.random() * 0.1; // 随机音量变化

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playMessageIncoming() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // 柔和的双音提示
    this.playEnvelopeTone(523.25, 'sine', now, 0.3, 0.2); // C5
    this.playEnvelopeTone(783.99, 'sine', now + 0.15, 0.4, 0.15); // G5
  }

  public playCheckResult(success: boolean) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    if (success) {
      // 成功：C Major和弦
      this.playEnvelopeTone(523.25, 'triangle', now, 0.4, 0.2); // C5
      this.playEnvelopeTone(659.25, 'triangle', now + 0.05, 0.4, 0.2); // E5
      this.playEnvelopeTone(783.99, 'triangle', now + 0.1, 0.6, 0.2); // G5
      this.playEnvelopeTone(1046.50, 'sine', now + 0.15, 0.8, 0.1); // C6
    } else {
      // 失败：不协和低音
      this.playEnvelopeTone(110.00, 'sawtooth', now, 0.6, 0.3); // A2
      this.playEnvelopeTone(116.54, 'sawtooth', now, 0.5, 0.3); // A#2 (半音冲突)
      // 加上低通滤波扫描
      if (this.sfxGain) {
          // 模拟一种下沉的感觉
      }
    }
  }

  public playDiceRoll() {
    if (!this.ctx || !this.sfxGain) return;
    // 快速随机敲击声
    for(let i=0; i<6; i++) {
        const time = this.ctx.currentTime + (i * 0.08) + (Math.random() * 0.02);
        this.playEnvelopeTone(800 + Math.random()*400, 'square', time, 0.01, 0.05);
    }
  }
}

export const AudioService = new AudioController();

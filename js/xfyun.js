/* ============================================================
 * 况一承的小书桌 · 讯飞语音评测（ISE WebAPI）客户端
 * 协议：wss://ise-api.xfyun.cn/v2/open-ise，HMAC-SHA256 签名
 * 流程：录音 → 转 16k 16bit 单声道 PCM → 分帧上传 → 返回总分
 * 依赖：js/xfyun-config.js（XFYUN_CONFIG）
 * ============================================================ */
'use strict';

const XFYUN = (() => {
  const CFG = (typeof XFYUN_CONFIG !== 'undefined') ? XFYUN_CONFIG : { appId: '', apiKey: '', apiSecret: '' };
  const HOST = 'ise-api.xfyun.cn';
  const PATH = '/v2/open-ise';

  function configured() {
    return !!(CFG.appId && CFG.apiKey && CFG.apiSecret);
  }

  /* ---------- SHA-256 / HMAC（纯 JS，经过标准向量验证，兼容任何环境） ---------- */
  function sha256Hex(str) {
    function rrot(v, n) { return (v >>> n) | (v << (32 - n)); }
    const pow = Math.pow, maxWord = pow(2, 32);
    const words = [];
    const bitLen = str.length * 8;
    let hash = sha256Hex._h || (sha256Hex._h = []), k = sha256Hex._k || (sha256Hex._k = []);
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    str += '\x80';
    while (str.length % 64 - 56) str += '\x00';
    for (let i = 0; i < str.length; i++) {
      const j = str.charCodeAt(i);
      if (j >> 8) return ''; /* 仅支持 ASCII 输入 */
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = ((bitLen / maxWord) | 0);
    words[words.length] = bitLen;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16);
      const oldHash = hash;
      hash = hash.slice(0, 8);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7]
          + (rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
              w[i - 16]
              + (rrot(w15, 7) ^ rrot(w15, 18) ^ (w15 >>> 3))
              + w[i - 7]
              + (rrot(w2, 17) ^ rrot(w2, 19) ^ (w2 >>> 10))
            ) | 0);
        const temp2 = (rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    let result = '';
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function hexToBin(hex) {
    let s = '';
    for (let i = 0; i < hex.length; i += 2) s += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    return s;
  }

  function hmacSha256Hex(keyStr, msgStr) {
    let k = keyStr;
    if (k.length > 64) k = hexToBin(sha256Hex(k));
    while (k.length < 64) k += '\x00';
    let ipad = '', opad = '';
    for (let i = 0; i < 64; i++) {
      ipad += String.fromCharCode(k.charCodeAt(i) ^ 0x36);
      opad += String.fromCharCode(k.charCodeAt(i) ^ 0x5c);
    }
    return sha256Hex(opad + hexToBin(sha256Hex(ipad + msgStr)));
  }

  async function buildUrl() {
    const date = new Date().toUTCString();
    const origin = 'host: ' + HOST + '\ndate: ' + date + '\nGET ' + PATH + ' HTTP/1.1';
    const signature = btoa(hexToBin(hmacSha256Hex(CFG.apiSecret, origin)));
    const authorization = 'api_key="' + CFG.apiKey + '", algorithm="hmac-sha256", headers="host date request-line", signature="' + signature + '"';
    return 'wss://' + HOST + PATH +
      '?authorization=' + encodeURIComponent(btoa(authorization)) +
      '&date=' + encodeURIComponent(date) +
      '&host=' + encodeURIComponent(HOST);
  }

  /* 音频 → 16k 16bit 单声道 PCM（Int16Array） */
  async function toPcm16k(arrayBuffer) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const audioBuf = await ctx.decodeAudioData(arrayBuffer);
    const src = audioBuf.getChannelData(0);
    const rate = audioBuf.sampleRate;
    const outLen = Math.ceil(src.length / rate * 16000);
    const out = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const t = i / 16000 * rate;
      const i0 = Math.floor(t);
      const i1 = Math.min(i0 + 1, src.length - 1);
      const frac = t - i0;
      const v = src[i0] * (1 - frac) + src[i1] * frac;
      out[i] = Math.round(Math.max(-1, Math.min(1, v)) * 32767);
    }
    ctx.close();
    return out;
  }

  /* 对给定句子打分：返回 { total, accuracy, fluency, integrity, isRejected, raw? } */
  function score(sentence, audioBlob) {
    return new Promise((resolve, reject) => {
      (async () => {
        try {
          const url = await buildUrl();
          const ws = new WebSocket(url);
          let settled = false;
          const finish = (err, ok) => {
            if (settled) return;
            settled = true;
            try { ws.close(); } catch (e) { /* 忽略 */ }
            if (err) reject(err); else resolve(ok);
          };
          ws.onopen = async () => {
            try {
              const pcm = await toPcm16k(await audioBlob.arrayBuffer());
              const pcm8 = new Uint8Array(pcm.buffer);
              /* 评测文本：明文 UTF-8（BOM + [content] 节点），不加 base64 —— 官方协议要求 */
              const text = '\uFEFF[content]\n' + sentence;
              /* 1. ssb 首帧 */
              ws.send(JSON.stringify({
                common: { app_id: CFG.appId },
                business: {
                  sub: 'ise', ent: 'en_vip', category: 'read_sentence',
                  text: text, tte: 'utf-8', rstcd: 'utf8', ttp_skip: true,
                  cmd: 'ssb', aue: 'raw', auf: 'audio/L16;rate=16000',
                },
                data: { status: 0 },
              }));
              /* 2. 音频帧（第一帧 aus:1，其余 aus:2） */
              const CHUNK = 1280;
              let first = true;
              for (let off = 0; off < pcm8.length; off += CHUNK) {
                const end = Math.min(off + CHUNK, pcm8.length);
                ws.send(JSON.stringify({
                  common: { app_id: CFG.appId },
                  business: { aus: first ? 1 : 2, cmd: 'auw', aue: 'raw' },
                  data: { status: 1, data: bytesToB64(pcm8.slice(off, end)) },
                }));
                first = false;
              }
              /* 3. 结束帧（空 data） */
              ws.send(JSON.stringify({
                common: { app_id: CFG.appId },
                business: { aus: 4, cmd: 'auw', aue: 'raw' },
                data: { status: 2, data: '' },
              }));
            } catch (e) { finish(e); }
          };
          ws.onmessage = e => {
            let msg;
            try { msg = JSON.parse(e.data); } catch (err) { return; }
            if (msg.code !== 0) { finish(new Error(msg.message || ('讯飞错误 code ' + msg.code))); return; }
            if (msg.data && msg.data.status === 2) {
              let xml;
              try {
                const bin = atob(msg.data.data);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                xml = new TextDecoder('utf-8').decode(bytes);
              } catch (err) { xml = ''; }
              const m = xml.match(/<read_chapter[^>]*>/);
              if (m) {
                const get = name => { const x = m[0].match(new RegExp(name + '="([\\d.]+)"')); return x ? Math.round(+x[1]) : null; };
                finish(null, {
                  total: get('total_score'),
                  accuracy: get('accuracy_score'),
                  fluency: get('fluency_score'),
                  integrity: get('integrity_score'),
                  isRejected: /is_rejected="true"/.test(m[0]),
                });
              } else {
                finish(null, { total: null, accuracy: null, fluency: null, integrity: null, isRejected: false, raw: xml.slice(0, 300) });
              }
            }
          };
          ws.onerror = () => finish(new Error('连接讯飞失败（检查网络/密钥）'));
        } catch (e) { reject(e); }
      })();
    });
  }

  return { configured, score };
})();

// scgd.js  – 四川广电直播 (Node/ ku9 环境)
// 调用示例：http://A/ku9/js/scgd.js?id=101
// 频道列表：http://A/ku9/js/scgd.js?id=list

function main(item) {
    try {
        const url   = item.url;
        let   id    = ku9.getQuery(url, 'id') || 'list';

        /* ---------- 1 频道映射表 ---------- */
        const CHANNELS = {
  "101": {"id": 101, "name": "CCTV-1高清"},
  "801": {"id": 801, "name": "CCTV-2高清"},
  "103": {"id": 103, "name": "CCTV-3高清"},
  "39": {"id": 39, "name": "CCTV-4高清"},
  "105": {"id": 105, "name": "CCTV-5高清"},
  "107": {"id": 107, "name": "CCTV-5+高清"},
  "12": {"id": 12, "name": "CCTV-6高清"},
  "802": {"id": 802, "name": "CCTV-7高清"},
  "118": {"id": 118, "name": "CCTV-8高清"},
  "803": {"id": 803, "name": "CCTV-9记录高清"},
  "804": {"id": 804, "name": "CCTV-10高清"},
  "55": {"id": 55, "name": "CCTV-11"},
  "805": {"id": 805, "name": "CCTV-12高清"},
  "5": {"id": 5, "name": "CCTV-13"},
  "806": {"id": 806, "name": "CCTV-14高清"},
  "70": {"id": 70, "name": "CCTV-15"},
  "817": {"id": 817, "name": "CCTV-17高清"},
  "3393": {"id": 3393, "name": "CETV-1"},
  "391": {"id": 391, "name": "CETV-2高清"},
  "83": {"id": 83, "name": "SCTV-1高清"},
  "301": {"id": 301, "name": "SCTV-2高清"},
  "302": {"id": 302, "name": "SCTV-3高清"},
  "2096": {"id": 2096, "name": "SCTV-4高清"},
  "116": {"id": 116, "name": "SCTV-5高清"},
  "303": {"id": 303, "name": "SCTV-7高清"},
  "304": {"id": 304, "name": "SCTV-8高清"},
  "2097": {"id": 2097, "name": "SCTV-9高清"},
  "306": {"id": 306, "name": "峨眉电影"},
  "110": {"id": 110, "name": "北京卫视高清"},
  "112": {"id": 112, "name": "江苏卫视高清"},
  "119": {"id": 119, "name": "天津卫视高清"},
  "109": {"id": 109, "name": "深圳卫视高清"},
  "138": {"id": 138, "name": "贵州卫视"},
  "113": {"id": 113, "name": "浙江卫视高清"},
  "115": {"id": 115, "name": "东方卫视高清"},
  "117": {"id": 117, "name": "山东卫视高清"},
  "807": {"id": 807, "name": "安徽卫视高清"},
  "120": {"id": 120, "name": "湖北卫视高清"},
  "809": {"id": 809, "name": "重庆卫视高清"},
  "808": {"id": 808, "name": "辽宁卫视"},
  "136": {"id": 136, "name": "云南卫视"},
  "202": {"id": 202, "name": "江西卫视"},
  "207": {"id": 207, "name": "广西卫视"},
  "114": {"id": 114, "name": "广东卫视高清"},
  "79": {"id": 79, "name": "河南卫视"},
  "121": {"id": 121, "name": "黑龙江卫视"},
  "208": {"id": 208, "name": "吉林卫视"},
  "555": {"id": 555, "name": "陕西卫视"},
  "217": {"id": 217, "name": "内蒙古卫视"},
  "111": {"id": 111, "name": "湖南卫视高清"},
  "204": {"id": 204, "name": "青海卫视"},
  "201": {"id": 201, "name": "山西卫视"},
  "209": {"id": 209, "name": "甘肃卫视"},
  "4001": {"id": 4001, "name": "卡酷卡通"},
  "3445": {"id": 3445, "name": "金鹰纪实HD"},
  "4003": {"id": 4003, "name": "兵团卫视"},
  "3494": {"id": 3494, "name": "康巴卫视"},
  "215": {"id": 215, "name": "西藏卫视"},
  "4002": {"id": 4002, "name": "山东教育卫视"},
  "77": {"id": 77, "name": "福建卫视"},
  "203": {"id": 203, "name": "河北卫视"},
  "3340": {"id": 334, "name": "北京纪实"},
  "3446": {"id": 3446, "name": "金鹰卡通"},
  "3568": {"id": 3568, "name": "嘉佳卡通"},
  "3333": {"id": 3333, "name": "环球旅游"},
  "3334": {"id": 3334, "name": "环球购物"},
  "3396": {"id": 3396, "name": "央广购物"}
        };

        /* ---------- 2 列表模式 ---------- */
        if (id === 'list' || !CHANNELS[id]) {
            const base = url.split('?')[0];
            let txt = '频道列表,#genre#\n';
            for (let k in CHANNELS) txt += `${CHANNELS[k].name},${base}?id=${k}\n`;
            return JSON.stringify({ url: '', output: txt, type: 'text' });
        }

        const info = CHANNELS[id];

        /* ---------- 3 走 PHP 风格流程 ---------- */
        const result = getScgdUrl(info.id, info.name);
        if (result && result.url) {
            return JSON.stringify({
                url: result.url,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Referer': 'https://hnapi.dbkan.com/',
                    'Origin': 'https://hnapi.dbkan.com',
                    'Accept': '*/*',
                    'Connection': 'keep-alive'
                }
            });
        }
        return JSON.stringify({ url: '', error: result ? result.error : '未知错误' });
    } catch (e) {
        return JSON.stringify({ url: '', error: '系统错误:' + e.message });
    }
}

/* -------------------------------------------------
 * 核心流程：确保 baseinfo → 请求 playurl → 解密 → 返回
 * ------------------------------------------------- */
function getScgdUrl(chId, chName) {
    try {
        /* 1 设备信息（简化缓存：每次重新生成，也可落盘） */
        const base = ensureBaseinfo();
        const { mac, uuid } = base;

        /* 2 请求 playurl */
        const playResp = requestPlayurl(chId, mac, uuid);
        const { encUrl, quality, proto } = extractEncUrl(playResp);

        /* 3 解密 */
        const realUrl = decryptUrl(encUrl);
        if (!realUrl) return { error: 'URL 解密失败' };

        /* 4 简单校验 */
        if (!realUrl.startsWith('http')) return { error: '解密后 URL 不合法' };

        return { url: realUrl };
    } catch (e) {
        return { error: '获取播放地址异常:' + e.message };
    }
}

/* -------------------------------------------------
 * 设备信息：生成 + 调用 editloc 备案
 * ------------------------------------------------- */
function ensureBaseinfo() {
    const mac  = genRandomMac();
    const uuid = genUUIDv4();
    callEditloc(mac, uuid);      // 失败也继续
    return { mac, uuid };
}

function genRandomMac() {
    const hex = [];
    for (let i = 0; i < 6; i++) hex.push(Math.floor(Math.random() * 256).toString(16).padStart(2, '0'));
    return hex.join(':').toUpperCase();
}

function genUUIDv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function callEditloc(mac, uuid) {
    try {
        const lat  = randomCoord('30.33333969116211');
        const long = randomCoord('104.16412353515625');
        const ref  = `https://hnapi.dbkan.com/publics/location?mac=${encodeURIComponent(mac)}&uuid=${encodeURIComponent(uuid)}`;
        const body = `mac=${mac}&uuid=${uuid}&cp=6&lat=${lat}&long=${long}`;
        const hdr  = {
            'X-Requested-With': 'XMLHttpRequest',
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15',
            'Referer': ref,
            'Cookie': '_language=zh-cn',
            'Content-Type': 'application/x-www-form-urlencoded'
        };
        const res = ku9.request('https://hnapi.dbkan.com/publics/editloc', 'POST', hdr, body, false);
        if (!res || res.code !== 200) throw new Error('editloc 请求失败');
        const obj = JSON.parse(res.body);
        if (obj.msg !== 'success') throw new Error('editloc 返回非 success');
    } catch (e) {
        /* 非致命：仅日志 */
    }
}

function randomCoord(base) {
    const [i, d] = base.split('.');
    const keep   = d.slice(0, 2);
    const tail   = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join('');
    return `${i}.${keep}${tail}`;
}

/* -------------------------------------------------
 * 请求 playurl
 * ------------------------------------------------- */
function requestPlayurl(chId, mac, uuid) {
    const ts   = Date.now();
    const user = `-${ts}`;
    const dev  = ku9.md5(user);
    const parm = {
        channelId: chId,
        debug: 0,
        appName: '有线电视',
        channel: '60FA2A58112E1_',
        packagename: 'com.live.cabletv',
        uuid: uuid,
        cp: 6,
        mac: mac,
        vcode: 109,
        network: 'WIFI',
        sdkvcode: 11,
        vname: '1.0.9-live-cabletv',
        cpList: '7,3,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,',
        sdkvname: '1.0.8-live-cabletv',
        appKey: '60FA2A58112E1',
        appSecret: '94B585418CA373502BC41DE5295909BC',
        model: 'SAMSUNG',
        appBranch: 'dangbei',
        brand: 'HUAWEI',
        userid: user,
        dev_uuid: dev,
        deviceId: dev
    };
    const q = Object.keys(parm).map(k => `${k}=${encodeURIComponent(parm[k])}`).join('&');
    const url = `https://hnapi.dbkan.com/data/playurl?${q}`;
    const hdr = { 'User-Agent': 'okhttp/3.11.0' };
    const res = ku9.request(url, 'GET', hdr, '', false);
    if (!res || res.code !== 200) throw new Error('playurl 请求失败');
    return res.body;
}

/* -------------------------------------------------
 * 提取加密串
 * ------------------------------------------------- */
function extractEncUrl(jsonTxt) {
    const obj = JSON.parse(jsonTxt);
    if (obj.code !== 0) throw new Error('playurl 业务错误:' + obj.msg);
    const trans = obj.data.protocol.transcode;
    if (!trans || !trans.length) throw new Error('transcode 为空');
    let pick = trans.find(t => t.id === 'hd') || trans[0];
    return { encUrl: pick.url, quality: pick.id, proto: obj.data.protocol.name };
}

/* -------------------------------------------------
 * DES-CBC 解密
 * ------------------------------------------------- */
function decryptUrl(b64) {
    try {
        const pwd = 'beiup!@#';   // 8 byte
        const iv  = 'dang@#xx';   // 8 byte
        // 引 CryptoJS
        const code = ku9.get('https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js');
        eval(code);
        const encrypted = CryptoJS.enc.Base64.parse(b64.replace(/\s/g, '+'));
        const key = CryptoJS.enc.Utf8.parse(pwd);
        const cfg = { iv: CryptoJS.enc.Utf8.parse(iv), mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 };
        const decrypted = CryptoJS.DES.decrypt({ ciphertext: encrypted }, key, cfg);
        return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (e) {
        return '';
    }
}

function main(item) {
    const Ids = {
    'bjws4k': '5481pu3mib99s696hvtkq65c25n',
        'bjws': '573ib1kp5nk92irinpumbo9krlb',
        'bjjs': '54hv0f3pq079d4oiil2k12dkvsc',
        'btvwy': '54db6gi5vfj8r8q1e6r89imd64s',
        'btvkj': '53bn9rlalq08lmb8nf8iadoph0b',
        'btvys': '50mqo8t4n4e8gtarqr3orj9l93v',
        'btvcj': '50e335k9dq488lb7jo44olp71f5',
        'btvsh': '50j015rjrei9vmp3h8upblr41jf',
        'btvqn': '53grctge7jb8aeamggnot6fve1o',
        'btvxw': '53gpt1ephlp86eor6ahtkg5b2hf',
        'kaku': '55skfjq618b9kcq9tfjr5qllb7r'
    };

    // 获取频道ID参数
    const idKey = item.id || ku9.getQuery(item.url, "id");
    
    if (!idKey || !Ids.hasOwnProperty(idKey)) {
        return { error: "无效的频道ID" };
    }
    
    const gid = Ids[idKey];

    function buildBtimeUrl(id, typeId = 151, from = 'pc') {
        const secret = 'TtJSg@2g*$K4PjUH';
        const timestamp = Math.floor(Date.now() / 1000);
        const sign = ku9.md5(id + typeId + timestamp + secret).substring(0, 8);
        const callback = 'jQuery' + Math.floor(Math.random() * 900000000000000000 + 100000000000000000) + '_' + timestamp + Math.floor(Math.random() * 90 + 10);

        const params = {
            'from': from,
            'callback': callback,
            'id': id,
            'type_id': typeId,
            'timestamp': timestamp,
            'sign': sign,
            '_': timestamp + Math.floor(Math.random() * 90 + 10)
        };

        const queryString = Object.keys(params).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(params[key])
        ).join('&');
        
        return 'https://pc.api.btime.com/video/play?' + queryString;
    }

    function decodeStreamUrl(s) {
        if (s.indexOf('//') !== -1) return s;
        
        const rev = s.split('').reverse().join('');
        const b1 = ku9.decodeBase64(rev);
        if (!b1) return s;
        
        const b2 = ku9.decodeBase64(b1);
        return b2 || s;
    }

    const api = buildBtimeUrl(gid);
    const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Origin': 'https://www.btime.com',
        'Referer': 'https://www.btime.com/'
    };

    // 发送API请求
    let res = ku9.request(api, "GET", headers, null, false);
    
    if (!res || !res.body) {
        return { error: "API请求失败" };
    }

    // 解析JSONP响应
    const jsonp = res.body;
    const jsonpMatch = jsonp.match(/\((\{.*\})\)\s*;?$/s);
    
    if (!jsonpMatch) {
        return { error: "JSONP格式错误" };
    }

    let payload;
    try {
        payload = JSON.parse(jsonpMatch[1]);
    } catch (e) {
        return { error: "JSON解析错误" };
    }

    if (!payload || (payload.errno !== undefined && payload.errno !== 0)) {
        return { error: "API返回错误" };
    }

    const streams = payload.data && payload.data.video_stream ? payload.data.video_stream : [];
    if (!streams || streams.length === 0) {
        return { error: "未找到视频流" };
    }

    let streamUrl = null;
    for (let i = 0; i < streams.length; i++) {
        const st = streams[i];
        if (!st.stream_url) continue;
        
        streamUrl = decodeStreamUrl(st.stream_url);
        if (streamUrl) break;
    }

    if (!streamUrl) {
        return { error: "无有效流媒体地址" };
    }

    // 返回播放地址和headers
    return {
        url: streamUrl,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
            'Referer': 'https://www.btime.com/'
        }
    };
}
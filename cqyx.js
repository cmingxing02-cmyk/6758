function main(item) {
    try {
        const cityId = '5A';
        const defaultId = 'cctv1HD';
        const id = ku9.getQuery(item.url, 'id') || defaultId;
        
        const cacheKey = `cqyx_playurl_cache_${id}`;
        
        // 尝试从缓存获取播放地址
        const cachedData = ku9.getCache(cacheKey);
        if (cachedData) {
            const parsed = JSON.parse(cachedData);
            if (Date.now() < parsed.expire && isUrlValid(parsed.url)) {
                return { url: parsed.url };
            }
        }
        
        // 获取播放地址和过期时间
        const { url: playUrl, expire } = fetchPlayUrl(id, cityId);
        if (!playUrl) {
            throw new Error("无法获取播放地址");
        }
        
        // 缓存数据，缓存时间取 expire 与当前时间差
        ku9.setCache(cacheKey, JSON.stringify({ url: playUrl, expire }), expire - Date.now());
        
        return { url: playUrl };
        
    } catch (e) {
        return { error: "处理请求失败: " + e.message };
    }
}

// 检查缓存URL是否还能用
function isUrlValid(url) {
    try {
        const res = ku9.request(url, "HEAD");
        return res.status === 200;
    } catch {
        return false;
    }
}

function fetchPlayUrl(playId, cityId) {
    const relativeId = playId;
    const type = '1';
    const appId = "kdds-chongqingdemo";
    const timestamps = Date.now();
    
    const signStr = `aIErXY1rYjSpjQs7pq2Gp5P8k2W7P^Y@appId${appId}cityId${cityId}playId${playId}relativeId${relativeId}timestamps${timestamps}type${type}`;
    const sign = ku9.md5(signStr);
    
    const headers = {
        'appId': appId,
        'sign': sign,
        'timestamps': timestamps.toString(),
        'Content-Type': 'application/json;charset=utf-8'
    };
    
    const apiUrl = `https://portal.centre.live.cbncdn.cn/others/common/playUrlNoAuth?cityId=${cityId}&playId=${playId}&relativeId=${relativeId}&type=${type}`;
    
    const response = ku9.request(apiUrl, "GET", headers);
    if (!response.body) {
        throw new Error("API请求失败");
    }
    
    const urlData = JSON.parse(response.body);
    const protocol = urlData?.data?.result?.protocol;
    if (!Array.isArray(protocol) || protocol.length === 0) {
        throw new Error("无效的API响应");
    }
    
    const transcodes = protocol[0].transcode;
    if (!Array.isArray(transcodes) || transcodes.length === 0) {
        throw new Error("无有效播放源");
    }
    
    // 按画质从高到低排序
    transcodes.sort((a, b) => {
        const qa = a.quality?.includes('4K') ? 4000 : parseInt(a.quality) || 0;
        const qb = b.quality?.includes('4K') ? 4000 : parseInt(b.quality) || 0;
        return qb - qa;
    });
    
    const bestUrl = transcodes[0].url || '';
    
    // 尝试获取 expire 时间（毫秒）
    const expireTime = transcodes[0].expireTime 
        ? new Date(transcodes[0].expireTime).getTime()
        : Date.now() + 3600000; // 如果没有就默认 1 小时
    
    return { url: bestUrl, expire: expireTime };
}
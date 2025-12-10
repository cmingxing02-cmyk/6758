function main(item) {
    const url = item.url;
    var id = ku9.getQuery(url, "id") || "cctv1";
    
    // 频道映射表
    const channelMap = {
        "cctv1": "cctv1", "cctv2": "cctv2", "cctv3": "cctv3", 
        "cctv4": "cctv4", "cctv5": "cctv5", "cctv5plus": "cctv5plus",
        "cctv6": "cctv6", "cctv7": "cctv7", "cctv8": "cctv8",
        "cctv9": "cctv9", "cctv10": "cctv10", "cctv11": "cctv11",
        "cctv12": "cctv12", "cctv13": "cctv13", "cctv14": "cctv14",
        "cctv15": "cctv15", "cctv17": "cctv17", "cctv4m": "cctv4m",
        "cctv4o": "cctv4o",
        
        "dfws": "dfws", "hunws": "hunws", "zjws": "zjws",
        "jsws": "jsws", "gdws": "gdws", "bjws": "bjws",
        "szws": "szws", "ahws": "ahws", "hbws": "hbws",
        "sdws": "sdws", "jxws": "jxws", "hainws": "hainws",
        "hljws": "hljws", "dnws": "dnws", "hebiws": "hebiws",
        "scws": "scws", "lnws": "lnws", "cqws": "cqws",
        "henws": "henws", "gzws": "gzws", "gxws": "gxws",
        "jlws": "jlws", "sxws": "sxws", "tjws": "tjws",
        "qhws": "qhws", "gsws": "gsws", "xjws": "xjws",
        "shanxws": "shanxws"
    };
    
    // 检查频道是否存在
    if (!channelMap[id]) {
        return { 
            m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\n无效频道代码。可用频道: " + Object.keys(channelMap).join(', ') 
        };
    }
    
    const targetCode = channelMap[id];
    const liveType = targetCode.indexOf('cctv') === 0 ? 1 : 2;
    
    // 生成Cookie函数
    function generateCookies() {
        const timestamp = new Date().getTime();
        return "__tst_status=" + timestamp + "; EO_Bot_Ssid=" + (timestamp + 1000000) + "; UM_distinctid=1990472e4a49fd-092004ef22a0de8-26011051-168000-1990472e4a517ad; nickname=%E9%9D%99%E5%BE%85%E6%AD%BB%E4%BA%A1;";
    }
    
    // 请求头
    const headers = {
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Referer': 'https://jzb123.huajiaedu.com/tvs',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Cookie': generateCookies(),
        'Origin': 'https://jzb123.huajiaedu.com'
    };
    
    // API地址
    const apiUrl = "https://jzb123.huajiaedu.com/prod-api/iptv/getIptvList?liveType=" + liveType + "&deviceType=1";
    
    // 直接请求API数据（不使用代理简化流程）
    let res = ku9.request(apiUrl, "GET", headers, null, true);
    
    // 检查响应
    if (!res || !res.body) {
        // 尝试备用方案：直接使用原始API
        return { 
            m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\nAPI请求失败，响应为空" 
        };
    }
    
    // 尝试解析响应数据
    let data;
    try {
        data = JSON.parse(res.body);
    } catch (e) {
        // 如果响应包含脚本，可能是被拦截
        if (res.body.indexOf('<script>') !== -1 || res.body.indexOf('</html>') !== -1) {
            return { 
                m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\n请求被拦截，请检查网络环境" 
            };
        } else {
            return { 
                m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\nAPI返回数据解析失败" 
            };
        }
    }
    
    // 检查API返回状态
    if (!data) {
        return { 
            m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\nAPI返回数据为空" 
        };
    }
    
    if (data.code !== '0' && data.code !== 0) {
        const errorMsg = data.msg || data.message || "未知错误";
        return { 
            m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\nAPI返回异常: " + errorMsg 
        };
    }
    
    if (!data.list || !Array.isArray(data.list) || data.list.length === 0) {
        return { 
            m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\nAPI返回列表为空" 
        };
    }
    
    // 查找直播源 - 简化匹配逻辑
    let m3u8Url = null;
    let foundItem = null;
    
    // 首先尝试精确匹配
    for (let i = 0; i < data.list.length; i++) {
        const item = data.list[i];
        const channelCode = (item.play_source_code || item.code || "").toLowerCase();
        const streamUrl = item.play_source_url || item.url || item.streamUrl || item.playUrl || item.sourceUrl;
        
        if (channelCode && streamUrl && channelCode === targetCode) {
            m3u8Url = streamUrl;
            foundItem = item;
            break;
        }
    }
    
    // 如果没找到精确匹配，尝试模糊匹配
    if (!m3u8Url) {
        for (let i = 0; i < data.list.length; i++) {
            const item = data.list[i];
            const channelCode = (item.play_source_code || item.code || "").toLowerCase();
            const streamUrl = item.play_source_url || item.url || item.streamUrl || item.playUrl || item.sourceUrl;
            
            if (channelCode && streamUrl) {
                // 模糊匹配（包含关系或部分匹配）
                if (channelCode.indexOf(targetCode) !== -1 || 
                    targetCode.indexOf(channelCode) !== -1 ||
                    (channelCode.includes('cctv') && targetCode.includes('cctv') && 
                     channelCode.replace('cctv', '') === targetCode.replace('cctv', ''))) {
                    m3u8Url = streamUrl;
                    foundItem = item;
                    break;
                }
            }
        }
    }
    
    // 如果还没找到，尝试第一个有效的央视或卫视流
    if (!m3u8Url) {
        for (let i = 0; i < data.list.length; i++) {
            const item = data.list[i];
            const channelCode = (item.play_source_code || item.code || "").toLowerCase();
            const streamUrl = item.play_source_url || item.url || item.streamUrl || item.playUrl || item.sourceUrl;
            
            if (streamUrl && (streamUrl.indexOf('.m3u8') !== -1 || streamUrl.indexOf('http') === 0)) {
                // 优先选择类型匹配的
                if ((targetCode.indexOf('cctv') === 0 && channelCode.indexOf('cctv') === 0) ||
                    (targetCode.indexOf('cctv') === -1 && channelCode.indexOf('cctv') === -1)) {
                    m3u8Url = streamUrl;
                    foundItem = item;
                    break;
                }
            }
        }
    }
    
    // 如果还没找到，返回第一个有效的流
    if (!m3u8Url) {
        for (let i = 0; i < data.list.length; i++) {
            const item = data.list[i];
            const streamUrl = item.play_source_url || item.url || item.streamUrl || item.playUrl || item.sourceUrl;
            
            if (streamUrl && (streamUrl.indexOf('.m3u8') !== -1 || streamUrl.indexOf('http') === 0)) {
                m3u8Url = streamUrl;
                foundItem = item;
                break;
            }
        }
    }
    
    if (!m3u8Url) {
        // 提供一些调试信息
        const sampleChannels = [];
        for (let i = 0; i < Math.min(data.list.length, 5); i++) {
            const item = data.list[i];
            const channelCode = item.play_source_code || item.code;
            if (channelCode) {
                sampleChannels.push(channelCode);
            }
        }
        
        return { 
            m3u8: "#EXTM3U\n#EXT-X-VERSION:3\n#EXTINF:-1,错误\n未找到频道 [" + targetCode + "] 的直播源。列表中的频道示例: " + sampleChannels.join(', ') 
        };
    }
    
    // 返回播放地址
    return { 
        url: m3u8Url,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': 'https://jzb123.huajiaedu.com/',
            'Origin': 'https://jzb123.huajiaedu.com'
        }
    };
}
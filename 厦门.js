function main(item) {
    // 获取地址
    const url = item.url;
    
    // 解析查询参数
    const params = ku9.Uri(url).Params;
    
    // 判断是否有id参数
    if (params && params.id) {
        // ID请求模式 - 获取m3u8地址
        const id = params.id;
        return handleM3u8Request(id);
    } else {
        // 如果没有id参数，返回错误
        return JSON.stringify({ error: "Invalid request, id parameter required" });
    }
}

// 处理m3u8请求
function handleM3u8Request(id) {
    // 1. 从缓存获取m3u8地址
    const cacheKey = "xmtv_" + id;
    const cachedUrl = ku9.getCache(cacheKey);
    
    if (cachedUrl) {
        // 缓存有效，使用缓存的m3u8地址
        return returnM3u8WithHeaders(cachedUrl);
    } else {
        // 缓存无效或不存在，从网络获取
        const m3u8Url = getM3u8UrlFromWeb(id);
        
        if (m3u8Url) {
            // 缓存m3u8地址，有效期1小时（3600000毫秒）
            ku9.setCache(cacheKey, m3u8Url, 3600000);
            return returnM3u8WithHeaders(m3u8Url);
        } else {
            return JSON.stringify({ error: "Failed to get m3u8 URL" });
        }
    }
}

// 从网络获取m3u8地址
function getM3u8UrlFromWeb(id) {
    const apiUrl = "https://mapi1.kxm.xmtv.cn/api/v1/channel.php?channel_id=" + id;
    
    // 设置请求头
    const headers = {
        'Referer': 'https://seexm2024.kxm.xmtv.cn/',
        'User-Agent': 'Mozilla/5.0'
    };
    
    // 发送请求
    const response = ku9.request(apiUrl, "GET", headers);
    
    if (response && response.body) {
        try {
            // 解析JSON响应
            const jsonData = JSON.parse(response.body);
            
            // 检查jsonData是否为数组且不为空
            if (jsonData && Array.isArray(jsonData) && jsonData.length > 0) {
                const channelData = jsonData[0];
                
                // 尝试获取channel_stream[0].m3u8地址
                if (channelData.channel_stream && 
                    Array.isArray(channelData.channel_stream) && 
                    channelData.channel_stream.length > 0) {
                    return channelData.channel_stream[0].m3u8;
                }
                // 如果没有channel_stream，尝试获取顶层的m3u8
                else if (channelData.m3u8) {
                    return channelData.m3u8;
                }
            }
        } catch (e) {
            console.log("JSON解析错误: " + e);
        }
    }
    
    return null;
}

// 返回带有请求头的m3u8地址
function returnM3u8WithHeaders(m3u8Url) {
    // 设置请求头
    const headers = {
        'Referer': 'https://seexm2024.kxm.xmtv.cn/',
        'User-Agent': 'Mozilla/5.0',
        'Accept': '*/*'
    };
    
    // 直接返回m3u8地址和请求头，让播放器直接请求
    return JSON.stringify({ 
        url: m3u8Url, 
        headers: headers
    });
}
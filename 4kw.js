function main(item) {
    // 定义常量
    const key = '01234567890123450123456789012345';
    const url1 = 'https://api.chinaaudiovisual.cn/web/user/getVisitor';
    const url2 = 'https://api.chinaaudiovisual.cn/column/getColumnAllList';
    
    // 完整频道映射表（基于原始PHP脚本）
    const idMap = {
        'btv4k': 91417,
        'sh4k': 96050,
        'js4k': 95925,
        'zj4k': 96039,
        'sd4k': 95975,
        'hn4k': 96038,
        'gd4k': 93733,
        'sc4k': 95965,
        'sz4k': 93735
    };

    // 频道名称映射（用于列表功能）
    const channelNameMap = {
        'btv4k': '北京卫视4K',
        'sh4k': '上海卫视4K',
        'js4k': '江苏卫视4K',
        'zj4k': '浙江卫视4K',
        'sd4k': '山东卫视4K',
        'hn4k': '湖南卫视4K',
        'gd4k': '广东卫视4K',
        'sc4k': '四川卫视4K',
        'sz4k': '深圳卫视4K'
    };

    /**
     * 生成签名函数
     */
    function makeSign(url, params, timeMillis, key) {
        const payload = {
            url: url,
            params: params,
            time: timeMillis
        };
        const payloadJson = JSON.stringify(payload);
        const encrypted = ku9.opensslEncrypt(payloadJson, 'AES-256-ECB', key, 0, '');
        return encrypted.replace(/\r?\n|\r/g, '');
    }

    // 处理列表请求
    const id = item.id || '';
    if (id === "list") {
        const baseUrl = item.url.split('?')[0];
        let content = "4K频道列表,#genre#\n";
        for (const cid in idMap) {
            content += `${channelNameMap[cid]},${baseUrl}?id=${cid}\n`;
        }
        return { m3u8: content };
    }

    // 获取token缓存
    const tokenCache = ku9.getCache("visitor_token");
    let token = tokenCache ? tokenCache : null;

    if (!token) {
        // 第一步请求获取token
        const time1 = Date.now();
        const sign1 = makeSign(url1, '', time1, key);
        
        const headers1 = {
            'Content-Type': 'application/json',
            'headers': '1.1.3',
            'sign': sign1
        };
        
        const res1 = ku9.request(url1, "POST", headers1, "{}", true);
        if (res1.code !== 200) {
            return JSON.stringify({ error: "第一步请求失败，状态码: " + res1.code });
        }
        
        try {
            const data1 = JSON.parse(res1.body);
            if (!data1.success || !data1.data || !data1.data.token) {
                return JSON.stringify({ error: "第一步接口返回无效数据" });
            }
            token = data1.data.token;
            // 缓存token（24小时）
            ku9.setCache("visitor_token", token, 86400000);
        } catch (e) {
            return JSON.stringify({ error: "解析第一步响应失败: " + e.message });
        }
    }

    // 获取频道列表缓存 - 修正columnId为350
    const columnCache = ku9.getCache("column_all_list_350");
    let dataArr = columnCache ? JSON.parse(columnCache) : null;
    
    if (!dataArr) {
        // 第二步请求获取频道列表 - 修正columnId为350，添加User-Agent
        const columnId = 350; // 从33改为350，与PHP一致[2](@ref)
        const cityId = 0;
        const provinceId = 0;
        const version = "1.1.4";
        const params = `cityId=${cityId}&columnId=${columnId}&provinceId=${provinceId}&token=${encodeURIComponent(token)}&version=${version}`;
        const time2 = Date.now();
        const sign2 = makeSign(url2, params, time2, key);
        
        const headers2 = {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'okhttp/3.11.0', // 添加User-Agent，与PHP一致[4](@ref)
            'headers': '1.1.3',
            'sign': sign2
        };
        
        const res2 = ku9.request(url2, "POST", headers2, params, true);
        if (res2.code !== 200) {
            return JSON.stringify({ error: "第二步请求失败，状态码: " + res2.code });
        }
        
        try {
            dataArr = JSON.parse(res2.body);
            if (!dataArr.success) {
                return JSON.stringify({ error: "第二步接口返回失败" });
            }
            // 缓存频道列表（10分钟）- 修正缓存键名
            ku9.setCache("column_all_list_350", JSON.stringify(dataArr), 600000);
        } catch (e) {
            return JSON.stringify({ error: "解析第二步响应失败: " + e.message });
        }
    }

    // 查找播放地址 - 修正数据结构访问方式
    const targetId = idMap[id];
    let playUrl = null;
    if (dataArr.data && Array.isArray(dataArr.data)) {
        for (const item of dataArr.data) {
            // 修正为与PHP一致的访问方式：item.mediaAsset.id[2](@ref)
            if (item.mediaAsset && item.mediaAsset.id === targetId && item.mediaAsset.url) {
                playUrl = item.mediaAsset.url;
                break;
            }
        }
    }

    // 返回播放地址
    if (playUrl) {
        return JSON.stringify({
            url: playUrl,
            headers: {
                'Referer': 'https://api.chinaaudiovisual.cn/',
                'User-Agent': 'aliplayer'
            }
        });
    } else {
        return JSON.stringify({ 
            error: "404 Not Found", 
            status: 404,
            message: `未找到ID为${id}的频道资源，请检查columnId配置` 
        });
    }
}

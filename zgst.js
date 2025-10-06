/*
 * 脚本框架参考nox。仅作播放器功能测试，不得用于商业或非法用途，您必须在下载后24小时内，从设备中删除，否则后果自负。
 */function main(item) {
    // 定义常量
    const key = '01234567890123450123456789012345';
    const url1 = 'https://api.chinaaudiovisual.cn/web/user/getVisitor';
    const url2 = 'https://api.chinaaudiovisual.cn/column/getColumnAllList';
    
    // ID映射表
    const idMap = {
        'btv4k': 91417,
        'gd4k': 93733,
        'sz4k': 93735
    };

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

    const tokenCache = ku9.getCache("visitor_token");
    let token = tokenCache ? tokenCache : null;

    if (!token) {
        // 第一步请求获取token
        const time1 = Date.now();
        const sign1 = makeSign(url1, '', time1, key);
        
        const headers1 = {
            'Content-Type': 'application/json',
            'headers': '1.1.3',
            'sign': sign1  // 使用清理后的签名
        };
        
        const res1 = ku9.request(url1, "POST", headers1, "", true);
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

    // 获取频道列表
    const columnCache = ku9.getCache("column_all_list_33");
    let dataArr = columnCache ? JSON.parse(columnCache) : null;
    
    if (!dataArr) {
        // 第二步请求获取频道列表
        const columnId = 33;
        const paramsForSign = `columnId=${columnId}&token=${encodeURIComponent(token)}`;
        const time2 = Date.now();
        const sign2 = makeSign(url2, paramsForSign, time2, key);
        
        const headers2 = {
            'Content-Type': 'application/x-www-form-urlencoded',
            'headers': '1.1.3',
            'sign': sign2  // 使用清理后的签名
        };
        
        const res2 = ku9.request(url2, "POST", headers2, paramsForSign, true);
        if (res2.code !== 200) {
            return JSON.stringify({ error: "第二步请求失败，状态码: " + res2.code });
        }
        
        try {
            dataArr = JSON.parse(res2.body);
            if (!dataArr.success) {
                return JSON.stringify({ error: "第二步接口返回失败" });
            }
            // 缓存频道列表（10分钟）
            ku9.setCache("column_all_list_33", JSON.stringify(dataArr), 600000);
        } catch (e) {
            return JSON.stringify({ error: "解析第二步响应失败: " + e.message });
        }
    }

    // 处理频道ID
    const rawId = item.id;
    const targetId = idMap[rawId] || parseInt(rawId, 10);
    
    // 查找播放地址
    let playUrl = null;
    if (dataArr.data && Array.isArray(dataArr.data)) {
        for (const item of dataArr.data) {
            if (item.mediaAsset && item.mediaAsset.id === targetId && item.mediaAsset.url) {
                playUrl = item.mediaAsset.url;
                break;
            }
        }
    }

    // 返回结果 - 添加必要的Referer请求头
    if (playUrl) {
        return JSON.stringify({
            url: playUrl,
            headers: {
                'Referer': 'https://api.chinaaudiovisual.cn/'
            }
        });
    } else {
        return JSON.stringify({ 
            error: "404 Not Found", 
            status: 404,
            message: `未找到ID为${rawId}的频道资源`
        });
    }
}
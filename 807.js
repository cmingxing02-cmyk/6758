//********807使用说明********//
//https://iptv.cqshushu.com/jiekou.php获取807的token//自定义节目列表
function main(item) {
    const id = item.id; 
    const token = item.token; 
    
    const cacheKey = "iptv807_channel_list_" + token; 
    const cacheTime = 10 * 60 * 1000; 
    
    const baseUrl = "https://iptv.cqshushu.com/iptv807.php?jk=txt";
    const listUrl = baseUrl + "&token=" + token;
    
    let cachedList = ku9.getCache(cacheKey);
    let channelList = null;
    
    if (cachedList) {
        try {
            channelList = JSON.parse(cachedList);
        } catch (e) {
            channelList = null;
        }
    }
    
    if (!channelList) {
        let res = ku9.request(listUrl);
        if (res.code !== 200) {
            return { url: "" }; 
        }
        
        const listContent = res.body;
        const lines = listContent.split('\n');
        channelList = {};
        
        let currentGroup = '';
        for (let line of lines) {
            line = line.trim();
            if (line.endsWith(',#genre#')) {
                currentGroup = line.replace(',#genre#', '');
            } else if (line && line.includes(',')) {
                const parts = line.split(',');
                if (parts.length >= 2) {
                    const channelName = parts[0];
                    const channelUrl = parts[1];
                    channelList[channelName] = {
                        url: channelUrl,
                        group: currentGroup
                    };
                }
            }
        }
        ku9.setCache(cacheKey, JSON.stringify(channelList), cacheTime);
    }
    
    const channel = channelList[id];
    if (!channel) {
        return { url: "" };
    }

    const channelUrl = channel.url;
    const uri = ku9.Uri(channelUrl);
    const channelId = uri.Params.id;
    
    if (!channelId) {
        return { url: "" };
    }
    
    const apiUrl = "https://iptv.cqshushu.com/iptv807.php?id=" + channelId + "&token=" + token + "&api=1";
    
    let apiRes = ku9.request(apiUrl);
    if (apiRes.code !== 200) {
        return { url: "API请求失败" };
    }
    
    let apiResponse;
    try {
        apiResponse = JSON.parse(apiRes.body);
    } catch (e) {
        return { url: "" }; 
    }
    
    if (apiResponse.code !== 200) {
        return { url: apiResponse.message }; 
    }
    
    const headers = {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
        "Referer": "http://m.iptv807.com/"
    };
    
    return { 
        url: apiResponse.url, 
        headers: headers 
    };
}
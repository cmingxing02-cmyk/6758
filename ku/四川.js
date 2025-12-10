function main(item) {
    // 获取tag参数
    var tag = ku9.getQuery(item.url, "tag");
    
    // 获取播放地址
    var apiUrl = "http://api.vonchange.com/utao/sctv?tag=" + tag;
    var headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "tv-ref": "http://api.vonchange.com"
    };
    
    // 获取播放地址信息
    var response = ku9.request(apiUrl, "GET", headers, null, false);
    
    if (response && response.body && response.body.trim() !== "") {
        try {
            // 解析JSON响应
            var data = JSON.parse(response.body.trim());
            
            // 检查返回的数据结构
            if (data.url) {
                var playUrl = data.url;
                
                // 修复URL中的错误（根据图片内容，URL中有错误的"V"字符）
                playUrl = playUrl.replace(/V/g, '');
                
                // 构建返回对象
                var result = {
                    url: playUrl
                };
                
                // 添加headers（优先使用API返回的headers，如果没有则使用默认的）
                if (data.headers && typeof data.headers === 'object') {
                    result.headers = data.headers;
                } else {
                    result.headers = {
                        "tv-ref": "https://www.sctv.com/",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
                        "Referer": "https://www.sctv.com/"
                    };
                }
                
                // 添加host映射（如果需要）
                if (playUrl.includes("scgczm.com")) {
                    result.host = {
                        "Vtvshow.scgczm.com": "127.0.0.1",
                        "tvshow.scgczm.com": "127.0.0.1"
                    };
                }
                
                return result;
            } else {
                // 如果JSON中没有url字段，尝试直接作为URL处理
                var playUrl = response.body.trim();
                playUrl = playUrl.replace(/V/g, '');
                
                return {
                    url: playUrl,
                    headers: {
                        "tv-ref": "https://www.sctv.com/",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
                        "Referer": "https://www.sctv.com/"
                    }
                };
            }
        } catch (e) {
            // JSON解析失败，尝试直接作为URL处理
            var playUrl = response.body.trim();
            playUrl = playUrl.replace(/V/g, '');
            
            return {
                url: playUrl,
                headers: {
                    "tv-ref": "https://www.sctv.com/",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
                    "Referer": "https://www.sctv.com/"
                }
            };
        }
    }
    
    // 如果获取失败，返回空结果
    return { url: "" };
}
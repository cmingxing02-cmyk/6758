function main(item) {
    const url = item.url;
    
    // 获取今天的日期，格式为 YYYY-MM-DD
    var today = new Date();
    var year = today.getFullYear();
    var month = (today.getMonth() + 1).toString().padStart(2, '0');
    var day = today.getDate().toString().padStart(2, '0');
    var todayStr = year + '-' + month + '-' + day;
    
    // 构建 JSON 参数
    var jsonParam = JSON.stringify({
        'id': 'TvCh1540979167111228',
        'day': todayStr
    });
    
    // URL 编码 JSON 参数并构建 API 地址
    var encodedParam = encodeURIComponent(jsonParam);
    var apiUrl = 'https://api.btzx.com.cn/mobileinf/rest/cctv/videolivelist/dayWeb?json=' + encodedParam;
    
    // 发送 GET 请求
    var res = ku9.request(apiUrl, "GET", null, null, false);
    
    // 检查请求是否成功
    if (res.code !== 200 || !res.body) {
        return { error: "请求API失败，状态码：" + (res.code || "未知") };
    }
    
    try {
        // 解析 JSON 数据
        var jsonData = JSON.parse(res.body);
        
        // 按照 PHP 代码的逻辑提取播放地址
        // PHP: $res['videolivelist'][0]['urlhd'] ?? $res['videolivelist'][0]['url'] ?? ''
        if (jsonData.videolivelist && 
            Array.isArray(jsonData.videolivelist) && 
            jsonData.videolivelist.length > 0) {
            
            var firstVideo = jsonData.videolivelist[0];
            var m3u8Url = firstVideo.urlhd || firstVideo.url || '';
            
            if (m3u8Url) {
                // 返回播放地址
                return { url: m3u8Url };
            } else {
                return { error: "未找到播放地址（无urlhd或url字段）" };
            }
        } else {
            return { error: "API返回数据格式不正确或无videolivelist字段" };
        }
        
    } catch (e) {
        return { error: "解析数据失败：" + e.toString() };
    }
}
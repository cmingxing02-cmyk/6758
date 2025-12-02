function main(item) {
    // 获取参数 id，默认值为 "0"
    var id = item.id || "0";
    var idInt = parseInt(id); // 转为整数用于数组索引

    // 目标 API 地址
    var apiUrl = "http://api.vtibet.cn/xizangmobileinf/rest/xz/cardgroups";

    // 请求头
    var headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'okhttp/3.12.11'
    };

    // 请求体
    var postData = 'json=%7B%22cardgroups%22%3A%22LIVECAST%22%2C%22paging%22%3A%7B%22page_no%22%3A%221%22%2C%22page_size%22%3A%22100%22%7D%2C%22version%22%3A%221.0.0%22%7D';

    // 发送 POST 请求
    var response = ku9.post(apiUrl, headers, postData);

    // 解析 JSON 响应
    var jsonObj = JSON.parse(response);

    // 获取播放地址
    var playUrl = jsonObj.cardgroups[1].cards[idInt].video.url_hd;

    // 返回播放地址
    return {
        url: playUrl,
        headers: {
            'Access-Control-Allow-Origin': '*'
        }
    };
}
//******** 江苏卫视直播源转换脚本 - 酷9可用版本 ********//
// 网络路径格式：http://你的域名/路径/k-web/ku9/js/jstv.js?id=频道ID
// 本地路径格式：http://127.0.0.1:9978/file/路径/ku9/js/jstv.js?id=频道ID

function main(item) {
    const url = item.url;
    const id = ku9.getQuery(url, "id") || 'jsws';
    
    // 频道映射表
    const channelMap = {
        'jsws4k': "jsws4kpro", //江苏卫视4K
        'jsws': "jsws_live", //江苏卫视
        'jscs': "jscs_live", //江苏城市
        'jszy': "jszy_live", //江苏综艺
        'jsys': "jsys_live", //江苏影视
        'jsxw': "jsxw_live", //江苏新闻
        'jsjy': "jsjy_live", //江苏教育
        'jsty': "jsxx_live", //江苏体育休闲
        'jsgj': "jsgj_live", //江苏国际
        'ymkt': "ymkt_live", //优漫卡通
        
        'nj1': "nanjing", //南京新闻综合
        'njlh': "luhe", //六合新闻综合
        
        'wx1': "wuxi", //无锡新闻综合
        'wxjy': "jiangyin", //江阴新闻综合
        
        'xz1': "xuzhou", //徐州新闻综合
        'xzpz': "pizhou", //邳州综合
        'xzxy': "xinyi", //新沂新闻综合
        'xzjw': "jiawang", //贾汪新闻综合
        'xzts': "tongshan", //铜山新闻综合
        
        'cz1': "changzhou", //常州新闻
        'czwj': "wujin", //武进综合
        
        'sz1': "suzhou", //苏州新闻综合
        'szcs': "changshu", //常熟综合
        'szwj': "wujiang", //吴江新闻综合
        'szzjg': "zhangjiagang", //张家港新闻综合
        
        'nt1': "nantong", //南通新闻综合
        
        'lyg1': "lianyungang", //连云港新闻综合
        'lygdh': "donghai", //东海新闻综合
        
        'ha1': "huaian", //淮安综合
        'haxy': "xuyi", //盱眙综合
        'hahz': "hongze", //洪泽综合
        
        'yc1': "yancheng", //盐城1套
        'ycxs': "xiangshui", //响水综合
        
        'yz1': "yangzhou", //扬州新闻
        'yzhj': "hanjiang", //邗江综合
        
        'zj1': "zhenjiang", //镇江新闻综合
        'zjjr': "jurong", //句容新闻综合
        
        'tz1': "taizhou", //泰州新闻
        'tzjj': "jingjiang", //靖江新闻
        'tztx': "taixing", //泰兴新闻综合
        'tzxh': "xinghua", //兴化新闻综合
        
        'sq1': "suqian", //宿迁综合
        'sqsy': "siyang"  //泗阳综合
    };
    
    const channelCode = channelMap[id] || channelMap['jsws'];
    const txTime = Math.floor(Date.now() / 1000) + 180;
    const txTimeHex = txTime.toString(16);
    const txSecret = ku9.md5("HCPMPKxQNrKAyjzR67JG" + channelCode + txTimeHex);
    
    const m3u8Url = `https://litchi-play-encrypted-site.jstv.com/live/${channelCode}.m3u8?txSecret=${txSecret}&txTime=${txTimeHex}`;
    
    // 获取M3U8内容
    const headers = {
        'Referer': 'https://live.jstv.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };
    
    let m3u8Content = ku9.get(m3u8Url, headers);
    
    if (m3u8Content && m3u8Content.includes('#EXTM3U')) {
        // 处理TS文件路径
        const baseUrl = "https://litchi-play-encrypted-site.jstv.com/live/";
        m3u8Content = m3u8Content.replace(/(.*?.ts)/gi, baseUrl + "$1");
        
        // 返回M3U8内容
        return JSON.stringify({ 
            m3u8: m3u8Content,
            headers: headers
        });
    } else {
        // 如果获取M3U8失败，直接返回播放地址
        return JSON.stringify({ 
            url: m3u8Url,
            headers: headers
        });
    }
}
function main(item) {
    // 1. 长江云各频道直播页面URL（关键：需替换为实际可访问的官方页面）
    const channelLivePageMap = {
        'hbtv': 'https://news.hbtv.com.cn/app/431',  
        'hbjs': 'https://news.hbtv.com.cn/app/432',  
        'hbzh': 'https://news.hbtv.com.cn/app/433',   
        'hbgg': 'https://news.hbtv.com.cn/app/434',
        'hbys': 'https://news.hbtv.com.cn/app/435',
        'hbsh': 'https://news.hbtv.com.cn/app/436',
        'hbjy': 'https://news.hbtv.com.cn/app/437',
        'hbls': 'https://news.hbtv.com.cn/app/438'
    };
    };
    };
    };
    };

    // 2. 获取URL中的频道ID（如?id=hbtv），默认加载湖北卫视
    const channelId = ku9.getQuery(item.url, "id") || "hbtv";

    // 3. 检查频道是否有效，无效则返回错误
    if (!channelLivePageMap[channelId]) {
        return JSON.stringify({
            error: true,
            message: "无法打开页面：无效频道ID",
            availableIds: ["hbtv（湖北卫视）", "hbjs（湖北经视）", "hbzh（湖北综合）"],
            tips: "请确认频道对应的直播页面URL是否正确"
        });
    }

    // 4. 配置请求头（必须带Referer，匹配长江云域名）
    const headers = {
        'Referer': 'https://news.hbtv.com.cn/',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36'
    };

    // 5. 视频处理JS（保留原核心逻辑：抓视频、全屏、去控制栏）
    const jscode = `
    (function(){
        const startTime = Date.now();
        document.documentElement.style.backgroundColor = 'black';
        document.body.style.visibility = 'hidden';
        document.body.style.margin = '0';
        document.body.style.padding = '0';

        // 从Shadow DOM抓视频元素
        function getVideoFromShadow() {
            const allElements = document.querySelectorAll('*');
            for(const el of allElements) {
                if(el.shadowRoot) {
                    const video = el.shadowRoot.querySelector('video');
                    if(video) return video;
                }
            }
            return null;
        }

        // 移除视频控制栏
        function removeVideoControls() {
            ['#control_bar', '.controls', '.vjs-control-bar', 'xg-controls'].forEach(sel => {
                document.querySelectorAll(sel).forEach(el => el.remove());
            });
        }

        // 配置全屏播放
        function setupFullscreenVideo(video) {
            const container = document.createElement('div');
            container.style.position = 'fixed';
            container.style.top = '0';
            container.style.left = '0';
            container.style.width = '100vw';
            container.style.height = '100vh';
            container.style.zIndex = '2147483647';
            container.style.backgroundColor = 'black';
            
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.objectFit = 'fill';
            container.appendChild(video);
            document.body.appendChild(container);

            // 延迟全屏，避免加载冲突
            setTimeout(() => {
                if(container.requestFullscreen) container.requestFullscreen();
                else if(container.webkitRequestFullscreen) container.webkitRequestFullscreen();
                video.muted = false;
                try { video.play(); } 
                catch(e) { video.muted = true; video.play(); }
            }, 500);
        }

        // 定时检查视频是否加载完成
        function checkVideoReady() {
            if(Date.now() - startTime > 15000) { // 15秒超时，恢复页面
                clearInterval(interval);
                document.body.style.visibility = 'visible';
                return;
            }

            const video = document.querySelector('video') || getVideoFromShadow();
            if(video && video.readyState > 0) {
                clearInterval(interval);
                removeVideoControls();
                setupFullscreenVideo(video);
                document.body.style.visibility = 'visible';
            }
        }

        const interval = setInterval(checkVideoReady, 100);
    })();
    `;

    // 6. 关键修正：WebView指向「频道直播页面」，而非JS文件
    return {
        webview: channelLivePageMap[channelId],  // 正确格式：webview://直播页面URL
        headers: headers,
        jscode: jscode
    };
}
<?php
// 本地缓存目录（确保有写入权限）
$cacheDir = __DIR__ . '/cache/';
if (!file_exists($cacheDir)) {
    mkdir($cacheDir, 0755, true);
}

// 目标PHP接口URL（根据实际修改）
$targetAPI = 'http://101.42.230.179/hbyhts.php'; // 替换为您的目标PHP地址

// 映射关系（从目标代码复制）
$result = [
    'nmgws' => 'nmgws',
    'hunws' => 'hunws',
    'xzws' => 'xzws',
    'xjws' => 'xjws',
    
    'cctv1' => 'cctv1',
    'cctv2' => 'cctv2',
    'cctv3' => 'cctv3',
    'cctv4' => 'cctv4',

];

$id = $_GET['id'] ?? null;

// 验证ID有效性
if (!$id || !isset($result[$id])) {
    http_response_code(404);
    die("Invalid channel ID");
}

// 生成缓存文件名
$cacheFile = $cacheDir . md5($id) . '.cache';

// 检查缓存有效性（5分钟内）
if (file_exists($cacheFile)) {
    $fileTime = filemtime($cacheFile);
    if (time() - $fileTime < 300) { // 300秒=5分钟
        $location = file_get_contents($cacheFile);
        header("Location: $location");
        exit;
    }
}

// 构造目标请求URL
$mappedId = $result[$id];
$requestUrl = $targetAPI."?id=$mappedId";

// 发送请求获取Location
$ch = curl_init($requestUrl);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER         => true,
    CURLOPT_NOBODY         => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_TIMEOUT        => 10,
    CURLOPT_USERAGENT      => 'Dalvik/1.6.0 (Linux; U; Android 4.4.2; B860AV1.1-T2 Build/00100000000000200000)'
]);

$response = curl_exec($ch);

if (curl_errno($ch)) {
    http_response_code(500);
    die("API request failed: " . curl_error($ch));
}

$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$location = '';

if ($httpCode == 302) {
    $headers = explode("\n", $response);
    foreach ($headers as $header) {
        if (stripos($header, 'Location:') === 0) {
            $location = trim(substr($header, 9));
            break;
        }
    }
}

curl_close($ch);

// 处理获取到的Location
if (empty($location)) {
    http_response_code(502);
    die("No redirect location found");
}

// 更新缓存文件
file_put_contents($cacheFile, $location);

// 执行跳转
header("Location: $location");
exit;